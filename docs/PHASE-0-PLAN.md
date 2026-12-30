# Phase 0 plan: setup and camera test

Checked on 30 December 2026. Follows section 17 of [MASTER-PROMPT.md](../MASTER-PROMPT.md).
**Status: approved on 30 December 2026.** Changes since: the test server will be in the client's account, and iPhone builds are made on a Mac. See [DECISIONS.md](DECISIONS.md).

## 1. What was inspected

This session runs on a cloud Linux computer, not on your Mac.

| Item | Found | What it means |
|---|---|---|
| Node.js | 22.24 | Ready |
| Xcode | None (needs a Mac) | iPhone builds need Expo's cloud service or your Mac |
| Android SDK | Not installed; Google's download site is blocked here | Android builds need that site allowed, Expo's cloud service, or your computer |
| Connected phones, emulator | None | Camera results can only come from you testing on real phones |
| Postgres 16 | Installed | Access rules can be tested here without any customer data |
| Expo and Supabase websites | Blocked by this session's network settings | Need to be allowed before cloud builds can start from here |

## 2. Library check

Versions come from the npm registry. "Matches" means the published version requirements agree. It does not mean the parts have been run together; that is what the camera test is for.

| Part | Version | Result |
|---|---|---|
| Expo | 58.1 (React Native 0.88, React 19.3) | Current stable release |
| Skia (drawing) | 2.14.0 | The exact version Expo 58 recommends |
| Worklets / Reanimated | 0.13.3 / 4.7.1 | Use Expo's versions. The newest ones may not be used until Expo adopts them |
| VisionCamera | 5.2.5 | Matches. Version 5 is a rewrite, so older examples do not apply |
| Fast TFLite (runs the model) | 3.0.1 | **Main risk.** Its own guide only shows VisionCamera 4 and says its version 5 example is private |

The guide does say version 5 can use the model directly, so we would write the connection ourselves. If that fails, the fallback is the approved one: a small Swift and Kotlin module behind `NailTryOnEngine`.

## 3. Biggest risks

1. **Camera, model and drawing may not work together** on version 5. Tested first, on both phones.
2. **No ready-made nail model.** Phase 0 uses a public hand-tracking model only to prove the parts connect. It finds fingertips, not nails, and will be labelled a technical test. It paints no nails.
3. **Training photos** with consent, from many people, decide whether Phase 3 passes. Start collecting early.
4. **iPhone access.** Installing cloud test builds on an iPhone needs a paid Apple Developer account. A Mac with Xcode can install on your own phone without it, with short expiry.
5. **Private data leaking between roles.** Access rules are written with the first tables and tested automatically.

## 4. What Phase 0 builds

| Step | Work | Proof |
|---|---|---|
| 1 | Expo and TypeScript project; separate folders for the eight parts in section 5; type check, lint and tests run on every push | Checks pass |
| 2 | App shell: design colours and fonts, English translation file, owner tabs, staff tabs, customer mode; loading, empty, offline and error states | Tests for which tabs each role gets |
| 3 | Backend: `studios`, `staff` and `audit_log`, with row-level security | Tests that staff cannot reach another studio or make themselves owner |
| 4 | Login with email and password, then Google. No open sign-up: the owner adds staff | Tests, then a login on both phones |
| 5 | Camera test screen: live camera, hand model, dots drawn on the matching frame, frames per second and delay shown | Results from both real phones, written into the decision log |
| 6 | Crash reports with personal details removed | A test crash arrives with no personal data |
| 7 | README, setup steps, decision log, known limits | In the repository |

Not included: customer records, prices, billing, the dashboard and nail colouring. Those tabs will say they are not built yet, with no made-up figures.

**Camera test result:** pass if it runs for 5 minutes on both phones without crashing, the dots follow the hand, and the speed is measured. The 20 frames per second target applies to Phase 4, but a much lower number now will be reported as a warning.

## 5. Needed from you

| Needed | For | When |
|---|---|---|
| Supabase test project | Login and data | Step 4 |
| Expo account and access token, or a Mac | Phone builds | Step 5 |
| Apple Developer account, or a Mac with Xcode | iPhone build | Step 5 |
| One Android phone and one iPhone, with model names | Camera test | Step 5 |
| Google sign-in keys; Apple sign-in may also be required on iPhone | Google login | End of step 4 |
| Sentry project | Crash reports | Step 6 |

Keys go into the services' own settings, never into Git or chat.

## 6. Phase 0 is done when

- the app opens on a real Android phone and a real iPhone
- login and access rules pass their tests
- the camera approach is proven or rejected with measured results
- you have approved the result

Steps 1 to 3 can be finished without any accounts.
