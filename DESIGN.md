# Design

## Interpretation

The warehouse is a 5×5 grid (columns A–E, rows 1–5). A1 is a transient transfer point. The other 24 cells are storage and hold at most one pallet. A load is palletization at A1 plus an immediate shuttle move into a free storage cell. An unload returns the pallet through A1 and removes it from stock; A1 never retains a pallet and there is no tray-clear step. Operations complete immediately. There is one shuttle; its identifier, status, and battery percentage live in the database.

All signed-in roles see the map, pallet details, and shuttle page. Technicians and admins load and unload. Auditors and admins see the dashboard. Only admins administer users. The same rules are enforced in the API.

## Architecture

Two applications:

- **API** — Django REST Framework, JWT (`simplejwt`), SQLite. Code is split by service app under `services/`: `health`, `accounts`, `warehouse`, `shuttle`, `occupancy`. Warehouse mutations live in `services/warehouse/operations.py` with row locks.
- **UI** — React, TypeScript, Vite, Material UI. Pages for login, map, shuttle, dashboard, and users. The map polls about every four seconds so another session’s changes appear within five seconds.

```
User ── JWT ──► API
                  ├── accounts (login, users, roles)
                  ├── warehouse (map, load, unload)
                  ├── shuttle (status)
                  └── occupancy (dashboard + 7-day series)
                        │
                        ▼
                     SQLite
```

## Data

- `User`: Django user plus `role` (`admin` | `auditor` | `technician`).
- `Location`: `code`, `column`, `row`, `kind` (`transfer` | `storage`).
- `Pallet`: identity and quantity; `in_stock` with a one-to-one location, or `unloaded` with location cleared.
- `Shuttle`: one row (`SHUTTLE-01`, `idle`, battery 87 after seed).
- `OccupancySnapshot`: one row per UTC date with occupied/free counts.

Pallet number and barcode must be unique among **in-stock** pallets. After unload they may be reused. Unloaded rows are kept for inspection of past identities but are not shown on the map.

## Permissions

| Capability | Admin | Auditor | Technician |
| --- | --- | --- | --- |
| Map, pallet details, shuttle | yes | yes | yes |
| Load / unload | yes | no (403) | yes |
| Dashboard | yes | yes | no (403) |
| Create users (auditor/technician), reset password, deactivate | yes | no | no |

New users cannot be created as admin. An admin cannot deactivate themselves or the last active admin. Access removal sets `is_active=False` rather than deleting rows.

## Validation and failures

Load is rejected when destination is missing, A1, unknown, or occupied; quantity is not a positive integer; pallet number or barcode is blank or already in stock. Unload is rejected for A1, unknown cells, or empty storage. Concurrent load/unload uses `select_for_update` on the location and pallet. UI surfaces API error text in alerts.

## Occupancy chart

Storage capacity is 24. Each history point is occupied vs free storage at **end of that UTC day**. Seed writes six synthetic past days (`is_synthetic=true`) and a today snapshot from live stock (`is_synthetic=false`). Live load/unload change today’s counts on the map immediately; the stored today snapshot is not rewritten on each operation, so the chart’s “today” value is the current live count when the dashboard is loaded (if no snapshot) or the seeded today snapshot plus current counts in the KPI cards. KPI cards always use live map counts. Sample history is **not** a reconstruction of real past operations.

## Assumptions

- Immediate operations; no movement animation or hardware.
- Polling (4s) is enough for cross-session visibility.
- Demo accounts are created/updated from `EVAL_*` environment variables; usernames default to `demo_admin`, `demo_auditor`, `demo_technician`.
- Repeating `seed_demo` does not duplicate locations, shuttle, or in-stock pallets; it does refresh demo passwords.

## Trade-offs

- **SQLite, not MongoDB.** The brief requires `SQLITE_PATH`, `migrate --noinput`, and a relational local database. MongoDB would fail evaluation. Service folders still isolate domain logic.
- JWT in `localStorage` is simple for a take-home SPA; XSS is an accepted risk versus cookie/CSRF complexity.
- Vite instead of CRA because both `VITE_API_BASE_URL` and `REACT_APP_API_BASE_URL` are mapped in `vite.config.ts`, and `npm start` still honours `HOST`/`PORT`.

## Deferred

- Hosted HTTPS deployment (free-tier Render + Cloudflare Pages or similar).
- Movement animation, multi-shuttle, battery drain.
- Rebuilding occupancy history from an operation log.
