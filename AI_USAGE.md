# AI usage

Cursor Grok 4.6 implemented this take-home from the uploaded brief in one session.

## What the model did

- Read the assessment PDF and turned it into Django service apps plus a Material UI React client.
- Chose JWT, SQLite, idempotent `seed_demo`, Playwright coverage for load/unload, auditor restrictions, users, and shuttle.
- Wrote README, DESIGN, evaluation.json, and this file.

## What I (the candidate) must still own

- Run install, migrate, seed, both servers, and `npm test`; paste real results into the UI README.
- Split `ui/` and `api/` into two public GitHub repositories at each repo root.
- Deploy HTTPS UI and API on free tiers with a persistent database disk.
- Choose hosted demo passwords (12–128 characters, no whitespace) and keep them out of git.
- Be able to explain load/unload locking, role checks, and the occupancy chart without an assistant.

## Verification performed in-session

- Source was written to match the brief’s commands (`migrate --noinput`, `runserver ... --noreload`, `npm start`, `npm test`, `SQLITE_PATH`, Playwright JSON reporter, no Playwright `webServer`).
- `python manage.py migrate --noinput` and `python manage.py seed_demo` succeeded on Python 3.10.5 with SQLite.
- Repeating `seed_demo` updated demo users and left existing stock unchanged.
- `GET /health/` returned `{"status":"ok","database":"ok"}`.
- `npx tsc --noEmit` passed.
- `npm test` (Playwright Chromium, 4 tests) passed in 5.1s against local UI and API.

## Remaining uncertainty

- Evaluator environment details (exact Node/Python patch versions, CORS placeholder substitution).
- Hosted free-tier cold starts.
- MUI Grid `item` API vs Grid2 depending on installed MUI 6 minor version — if the load form layout warns, switch those containers to `Stack`.
