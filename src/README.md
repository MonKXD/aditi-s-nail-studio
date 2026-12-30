# How the code is split

| Folder | Holds |
|---|---|
| `app/` | Screens only, one file per screen. `owner/`, `staff/` and `customer` are locked to their own users |
| `access/` | Sign-in, roles, customer mode |
| `tryon/` | Camera, model and drawing. In Phase 0, only the camera test |
| `integrations/` | Outside services: Supabase, crash reports |
| `shared/` | Design, screen text, settings |

`customers/`, `catalogue/`, `billing/` and `assistant/` are added in the phases that build them. The backend is in `/supabase`.

Rules: `shared/` never imports from the other folders. All screen text goes in `shared/i18n/en.json`; lint fails otherwise.
