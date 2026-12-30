-- Phase 0: studios, their people, and a log that cannot be changed.
-- The app can only read these tables. Changes go through checked functions.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create type public.staff_role as enum ('owner', 'staff');

create table public.studios (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  time_zone text not null default 'Asia/Kolkata',
  gst_registered boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios (id),
  user_id uuid not null references auth.users (id),
  role public.staff_role not null default 'staff',
  display_name text not null check (length(trim(display_name)) > 0),
  language text not null default 'en' check (language ~ '^[a-z]{2}$'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (studio_id, user_id)
);
create index staff_user_id_idx on public.staff (user_id);

create table public.audit_log (
  id bigint generated always as identity primary key,
  studio_id uuid not null references public.studios (id),
  actor_user_id uuid, -- null when done from the server, not by a signed-in person
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index audit_log_studio_time_idx on public.audit_log (studio_id, created_at desc);

-- Access checks. These run as their owner so the staff table's own rules do not loop.
create function private.is_member(studio uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff s
    where s.studio_id = studio and s.user_id = (select auth.uid()) and s.active
  );
$$;

create function private.is_owner(studio uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff s
    where s.studio_id = studio and s.user_id = (select auth.uid()) and s.active and s.role = 'owner'
  );
$$;

alter table public.studios enable row level security;
alter table public.staff enable row level security;
alter table public.audit_log enable row level security;

revoke all on public.studios, public.staff, public.audit_log from anon, authenticated;
grant select on public.studios, public.staff, public.audit_log to authenticated;

create policy "members read their studio" on public.studios
  for select to authenticated using (private.is_member(id));

create policy "people read themselves, owners read their team" on public.staff
  for select to authenticated
  using ((user_id = (select auth.uid()) and active) or private.is_owner(studio_id));

create policy "owners read their log" on public.audit_log
  for select to authenticated using (private.is_owner(studio_id));

-- Every change to the team is logged.
create function private.log_staff_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and (new.role, new.active, new.user_id, new.studio_id)
     is not distinct from (old.role, old.active, old.user_id, old.studio_id) then
    return new; -- name or language only
  end if;
  insert into public.audit_log (studio_id, actor_user_id, action, entity, entity_id, details)
  values (
    coalesce(new.studio_id, old.studio_id), auth.uid(), lower(tg_op), 'staff',
    coalesce(new.id, old.id),
    jsonb_build_object(
      'role_before', old.role, 'role_after', new.role,
      'active_before', old.active, 'active_after', new.active)
  );
  return coalesce(new, old);
end;
$$;

create trigger staff_change_logged after insert or update or delete on public.staff
  for each row execute function private.log_staff_change();

-- The log is add-only, even for the server.
create function private.refuse_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception '% cannot be changed or deleted', tg_table_name;
end;
$$;

create trigger audit_log_add_only before update or delete or truncate on public.audit_log
  for each statement execute function private.refuse_change();

-- The one thing a person may change about themselves.
create function public.set_my_language(new_language text) returns void
language sql security definer set search_path = '' as $$
  update public.staff set language = new_language where user_id = auth.uid() and active;
$$;

revoke all on all functions in schema private from public;
grant execute on function private.is_member(uuid), private.is_owner(uuid) to authenticated;
revoke all on function public.set_my_language(text) from public, anon;
grant execute on function public.set_my_language(text) to authenticated;
