# Known limits

**Not proven**
- The app has not run on any real phone yet. The camera test decides whether the camera approach stays.
- The Android release build compiles with the camera, model and drawing parts together (30 December 2026). The iPhone build has not been compiled; that needs the Mac.
- No Android phone is available for testing yet. Phase 0 can't be finished without one.
- Sign-in has been tested only against a stand-in, not a real server.
- Checks on GitHub had not started when Phase 0's first code was pushed. The same checks pass on a clean copy.

**Not built yet in Phase 0**
- Google sign-in. It needs the server and Google keys. Apple may then also require its own sign-in on iPhone.
- Adding staff inside the app. Until then it is done in Supabase; see [SETUP.md](SETUP.md).

**Must be solved later**
- **Customer mode is enforced on the phone only.** The owner stays signed in underneath, so the server can't yet tell a customer is holding the phone. The plan needs the server to refuse dashboard data in customer mode. This must be done before the owner dashboard (Phase 5B).
- Without internet, a signed-in person can't get past the access check when the app starts. Offline reading comes with customer records in Phase 1.
- The camera test needs one clear hand filling the square. A hand far away, turned or partly hidden may not be found.
- The icon is a placeholder, and the app identifier `com.aditisnailstudio.app` should be confirmed before any store release, because it can't be changed afterwards.
- `npm audit` reports warnings. They must be reviewed before launch.
