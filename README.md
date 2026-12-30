# Aditi's Nail Studio

An Android and iPhone app for a nail art studio: customer records, virtual nail try-on, billing and a private owner dashboard.

**Status:** Phase 0 in progress. The app shell, access rules and camera test are written. Nothing has been tested on a real phone yet.

| File | What it is |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | How to install the app on a phone, run the camera test and connect the server |
| [docs/PHASE-0-PLAN.md](docs/PHASE-0-PLAN.md) | The approved plan for this phase |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Decisions and camera test results |
| [docs/KNOWN-LIMITS.md](docs/KNOWN-LIMITS.md) | What is missing or unproven |
| [src/README.md](src/README.md) | How the code is split |
| [MASTER-PROMPT.md](MASTER-PROMPT.md) | The approved plan for the whole app (version 4) |
| [PHASE-PLAN.md](PHASE-PLAN.md) | Who does what, and what is needed from the client |

## Never commit

Passwords or keys, customer lists, hand or nail photos, invoices, consent forms, or identity and bank documents.
The `.gitignore` file blocks the common ones, but check every commit.
