# Decision log

| Date | Decision | Why |
|---|---|---|
| 30 Dec 2026 | Phase 0 plan approved | |
| 30 Dec 2026 | Test server will be in the client's own Supabase account | Your choice. Real sign-in waits until it exists |
| 30 Dec 2026 | iPhone builds are made on your friend's Mac with Xcode, not Expo's cloud | Your choice |
| 30 Dec 2026 | Expo 58, with the exact Skia, Reanimated and Worklets versions it recommends | Newer versions exist but are not matched to Expo 58 |
| 30 Dec 2026 | VisionCamera 5 with its own resizer and Skia add-ons | The resizer turns frames upright and gives the model its exact input format, so no custom native code is needed yet |
| 30 Dec 2026 | The model is copied to a file before loading | The model library can't open files packed inside an Android release build |
| 30 Dec 2026 | The camera test uses a square centre view and one hand model, with no separate palm finder | It proves the parts work together with the least code. The hand must fill the square |
| 30 Dec 2026 | The app can read staff, studio and log tables but not write to them | Changes go through checked server functions, so a role can't be changed from a phone |
| 30 Dec 2026 | Customer mode needs a phone lock, and stays on after a restart | Otherwise a customer could close the app or unlock it |
| 30 Dec 2026 | Crash reports keep only the error, code location, app version and phone model | No customer details may leave the app |

## Camera test results

None yet. Add the shared result from each real phone here.

| Date | Phone | Build | Average speed | Slowest 5 sec | Typical work | Crashes | Dots correct? |
|---|---|---|---|---|---|---|---|
