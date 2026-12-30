# Setup

## 1. On the Mac

Needs Node.js 22, Xcode with its command line tools, and CocoaPods.

```
git clone https://github.com/MonKXD/aditi-s-nail-studio.git
cd aditi-s-nail-studio
git checkout claude/loving-clarke-o9sglo
npm ci
cp .env.example .env.local
```

## 2. Install on an iPhone

1. Connect the iPhone by cable, tap **Trust**, and turn on **Settings > Privacy & Security > Developer Mode**.
2. Run `npx expo run:ios --device` and choose the iPhone.
3. If Xcode asks for signing: open the `.xcworkspace` file in `ios/`, choose the app target, then **Signing & Capabilities**, and pick your own Apple ID as the team. If it says the bundle identifier is taken, change `bundleIdentifier` in `app.json` to one of your own, delete the `ios` folder and run step 2 again. Don't commit that change.
4. With a free Apple ID, the app stops opening after 7 days. Run step 2 again.

The first screen says **Not connected yet**. That is expected until a server is added.

## 3. Run the camera test

Speed must be measured on a release build, because development builds are slower:

```
npx expo run:ios --device --configuration Release
```

1. Tap **Camera test**, then allow the camera.
2. Hold one hand upright so it fills the square. White dots should sit on the finger joints and pink dots on the fingertips.
3. Turn the hand, move it, and take it away. The dots should follow, then disappear.
4. Tap **Start 5-minute test** and keep a hand in view for most of it.
5. Tap **Share result** and add the text to [DECISIONS.md](DECISIONS.md), with the exact phone model.

Also note anything wrong: dots mirrored, turned sideways or in the wrong place, a black picture, a hot phone, or a crash.

## 4. Connect the client's test server

The client creates the Supabase project in their own account, in the Mumbai region, and invites you as a member.

1. In **Authentication > Sign In / Providers**, turn off new user sign-ups.
2. Run `npx supabase login`, then `npx supabase link` and choose the project, then `npx supabase db push`.
3. In **Authentication > Users**, add the owner's test account.
4. In the **SQL editor**, connect that account to the studio. Put in the real email:

```sql
with studio as (
  insert into public.studios (name) values ('Aditi''s Nail Studio (test)') returning id
)
insert into public.staff (studio_id, user_id, role, display_name)
select studio.id, users.id, 'owner', 'Owner' from studio, auth.users where users.email = 'OWNER_EMAIL';
```

5. Put the project address and the **publishable** key in `.env.local`. Never use the secret key in the app.
6. Build again as in step 2 of the iPhone section.

To add a staff member, add their account the same way, then:

```sql
insert into public.staff (studio_id, user_id, display_name)
select studios.id, users.id, 'THEIR NAME'
from public.studios, auth.users
where studios.name = 'Aditi''s Nail Studio (test)' and users.email = 'THEIR_EMAIL';
```

## 5. Checks

| Command | What it checks |
|---|---|
| `npm run check` | Types, code rules and app tests |
| `npm run test:db` | Database access rules, on a throwaway local Postgres |

Both also run on GitHub after every push.
