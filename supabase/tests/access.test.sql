-- Made-up people only. Any failed check stops the run.
\set ON_ERROR_STOP on
\set QUIET on

create schema test;
grant usage on schema test to public;

create function test.is(actual bigint, expected bigint, what text) returns void language plpgsql as $$
begin
  if actual is distinct from expected then
    raise exception 'FAILED: % (expected %, got %)', what, expected, actual;
  end if;
  raise notice 'ok: %', what;
end $$;

-- Passes only if the statement is refused with the expected kind of error.
create function test.refused(statement text, what text, code text default '42501') returns void language plpgsql as $$
begin
  begin
    execute statement;
  exception when others then
    if sqlstate = code then
      raise notice 'ok: %', what;
      return;
    end if;
    raise exception 'FAILED: % (wrong error %: %)', what, sqlstate, sqlerrm;
  end;
  raise exception 'FAILED: % (it was allowed)', what;
end $$;

create procedure test.sign_in(person text) language sql as $$
  select set_config('request.jwt.claim.sub', person, false);
$$;

\set owner_a '''aaaaaaaa-0000-0000-0000-000000000001'''
\set staff_a '''aaaaaaaa-0000-0000-0000-000000000002'''
\set left_a '''aaaaaaaa-0000-0000-0000-000000000003'''
\set owner_b '''bbbbbbbb-0000-0000-0000-000000000001'''
\set stranger '''cccccccc-0000-0000-0000-000000000001'''
\set studio_a '''aaaaaaaa-1111-0000-0000-000000000000'''
\set studio_b '''bbbbbbbb-1111-0000-0000-000000000000'''

insert into auth.users (id) values (:owner_a), (:staff_a), (:left_a), (:owner_b), (:stranger);
insert into public.studios (id, name) values (:studio_a, 'Studio A'), (:studio_b, 'Studio B');
insert into public.staff (studio_id, user_id, role, display_name, active) values
  (:studio_a, :owner_a, 'owner', 'Owner A', true),
  (:studio_a, :staff_a, 'staff', 'Staff A', true),
  (:studio_a, :left_a, 'owner', 'Former owner A', false),
  (:studio_b, :owner_b, 'owner', 'Owner B', true);

select test.is((select count(*) from public.studios where gst_registered), 0, 'studios start without GST');
select test.is((select count(*) from public.audit_log), 4, 'adding people is logged');

set role authenticated;

call test.sign_in(:owner_a);
select test.is((select count(*) from public.studios), 1, 'owner sees one studio');
select test.is((select count(*) from public.staff), 3, 'owner sees the whole team');
select test.is((select count(*) from public.staff where studio_id = :studio_b), 0, 'owner cannot see another studio''s team');
select test.is((select count(*) from public.audit_log), 3, 'owner sees only their own log');
select test.refused('insert into public.audit_log (studio_id, action, entity) values (''aaaaaaaa-1111-0000-0000-000000000000'', ''x'', ''x'')', 'owner cannot write to the log directly');
select test.refused('update public.studios set gst_registered = true', 'owner cannot switch GST on from the app');

call test.sign_in(:staff_a);
select test.is((select count(*) from public.studios), 1, 'staff see one studio');
select test.is((select count(*) from public.staff), 1, 'staff see only themselves');
select test.is((select count(*) from public.audit_log), 0, 'staff cannot see the log');
select test.refused('update public.staff set role = ''owner''', 'staff cannot make themselves owner');
select test.refused('insert into public.staff (studio_id, user_id, role, display_name) values (''bbbbbbbb-1111-0000-0000-000000000000'', ''aaaaaaaa-0000-0000-0000-000000000002'', ''owner'', ''x'')', 'staff cannot join another studio');
select test.refused('delete from public.staff', 'staff cannot remove people');
select test.refused('truncate public.staff', 'staff cannot empty the team');
select public.set_my_language('hi');
select test.is((select count(*) from public.staff where language = 'hi'), 1, 'staff can choose their language');
select test.refused('select public.set_my_language(''not a language'')', 'a wrong language is refused', '23514');

call test.sign_in(:left_a);
select test.is((select count(*) from public.studios), 0, 'someone who left sees no studio');
select test.is((select count(*) from public.staff), 0, 'someone who left sees no team');
select test.is((select count(*) from public.audit_log), 0, 'someone who left sees no log');

call test.sign_in(:stranger);
select test.is((select count(*) from public.studios) + (select count(*) from public.staff) + (select count(*) from public.audit_log), 0, 'a signed-in stranger sees nothing');

call test.sign_in('');
set role anon;
select test.refused('select * from public.studios', 'signed-out phones cannot read studios');
select test.refused('select * from public.staff', 'signed-out phones cannot read the team');
select test.refused('select * from public.audit_log', 'signed-out phones cannot read the log');
select test.refused('select public.set_my_language(''hi'')', 'signed-out phones cannot call functions');
reset role;

select test.is((select count(*) from public.staff where language = 'hi'), 1, 'a language change touches one person only');
select test.is((select count(*) from public.audit_log), 4, 'refused attempts and language changes add no log rows');
update public.staff set active = false where user_id = :staff_a;
select test.is((select count(*) from public.audit_log where details ->> 'active_after' = 'false' and details ->> 'active_before' = 'true'), 1, 'switching someone off is logged');
select test.refused('update public.audit_log set action = ''x''', 'the log cannot be changed, even by the server', 'P0001');
select test.refused('delete from public.audit_log', 'the log cannot be deleted, even by the server', 'P0001');
select test.refused('truncate public.audit_log', 'the log cannot be emptied, even by the server', 'P0001');

-- Catches any future table that is added without protection.
select test.is((select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity), 0, 'every table has row-level security');
