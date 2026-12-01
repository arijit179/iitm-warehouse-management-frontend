# Warehouse Management UI

React + TypeScript + Material UI client for a 5×5 warehouse floor. Pair with the Django API in the sibling `api` repository.

- [DESIGN.md](./DESIGN.md) — interpretation, permissions, validation, history definition
- [AI_USAGE.md](./AI_USAGE.md) — tools, verification, remaining uncertainty
- API setup: [../api/README.md](../api/README.md)

Hosted UI / API URLs belong in the submission form after deployment. This workspace copy is intended to be split into two public GitHub repositories (`ui` at one repo root, `api` at the other).

## Runtimes

- Node.js 18 or 20
- Python 3.10, 3.11, or 3.12 for the API

## Local evaluation

API (from `api/`):

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

UI (from `ui/`):

```bash
npm install
npm start
```

`npm start` honours `HOST` and `PORT` (defaults `127.0.0.1` and `3000`). The API origin is `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL`, or `API_BASE_URL`.

Copy `.env.example` to `.env` in both projects. Set the six `EVAL_*` variables before `seed_demo` and Playwright. Demo usernames:

- `demo_admin`
- `demo_auditor`
- `demo_technician`

Do not put hosted passwords in git, README, or test logs.

## Tests

```bash
npx playwright install chromium
npm test
```

`npm test` runs Playwright non-interactively on Chromium. JSON output goes to `PLAYWRIGHT_JSON_OUTPUT_FILE` when set, otherwise `playwright-report.json`. Tests read `UI_BASE_URL` / `BASE_URL` and the `EVAL_*` credentials. Playwright does not start servers; start API and UI first.

Recorded 1 Dec 2026 on this machine (API `runserver 127.0.0.1:8000 --noreload`, UI `npm start` on port 3000, Chromium):

```
Running 4 tests using 1 worker
  ok 1 e2e/warehouse.spec.ts › technician can load and unload a pallet through the map
  ok 2 e2e/warehouse.spec.ts › auditor can view the map and dashboard but not load stock
  ok 3 e2e/warehouse.spec.ts › admin can open user administration
  ok 4 e2e/warehouse.spec.ts › shuttle page shows identifier and battery
  4 passed (5.1s)
```

Exit code 0. Command: `npm test`. JSON reporter writes `PLAYWRIGHT_JSON_OUTPUT_FILE` or `playwright-report.json`.

## Known limitations

- SQLite is the database (assessment local contract). MongoDB was considered and rejected because `migrate --noinput` and `SQLITE_PATH` are required.
- Occupancy history for the previous six days is synthetic sample data; today’s point tracks live stock after seed.
- Shuttle status is stored, not simulated over time.
- Hosted deployment is not bundled; use a free persistent disk for the API database (do not rely on an ephemeral filesystem).
