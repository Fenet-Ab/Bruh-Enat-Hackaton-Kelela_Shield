# Kelela — Phase 2 Report: Backend Foundation, Database & Authentication

**Status:** Complete · **App version:** 0.2.0 · **Scope:** backend only (frontend preserved)

Phase 2 adds a secure, maintainable FastAPI + PostgreSQL backend that the
existing Next.js frontend can integrate with in a later phase. The frontend was
not modified except for an additive, unwired typed API client
(`src/lib/api.ts`).

---

## 1. What was delivered

A new `backend/` directory at the project root, with clean separation between
routes, schemas, services, models, and database configuration. Application
logic lives in services and route modules; `app/main.py` only assembles the app.

```
backend/
  app/
    main.py                    # app factory, CORS, logging middleware, routers
    core/  config, security, exceptions, logging, rate_limit, version
    api/   deps.py + routes/{health,auth,users,incidents}.py
    models/  base, user, user_session, incident, incident_note,
             evidence_record, audit_event
    schemas/ auth, user, incident, common
    services/ auth_service, incident_service, audit_service
    db/      session.py, init_db.py
  alembic/  env.py + versions/41d1aac63638_initial_schema.py
  tests/    conftest + test_health, test_auth, test_users, test_incidents
  requirements.txt, requirements-dev.txt, .env.example, .gitignore
  alembic.ini, pytest.ini, README.md
```

**Stack:** Python 3.12, FastAPI 0.115.6, Uvicorn 0.34.0, PostgreSQL 16,
SQLAlchemy 2.0.36, Alembic 1.14.0, Pydantic 2.10.4, pydantic-settings 2.7.0,
psycopg 3.2.3, argon2-cffi 23.1.0, pytest 8.3.4, httpx 0.28.1. No ML packages.

---

## 2. Database schema (Alembic-managed)

| Table              | Purpose                                                        |
| ------------------ | -------------------------------------------------------------- |
| `users`            | Accounts; UUID PK, unique indexed email, Argon2id hash.        |
| `sessions`         | Opaque server-side sessions; **only the SHA-256 hash** stored. |
| `incidents`        | Owned by a user; category/status/priority enums.               |
| `incident_notes`   | Notes linked to an incident and its owner.                     |
| `evidence_records` | **Metadata only** — no files, uploads, or encryption.          |
| `audit_events`     | Event type + resource reference; no sensitive content.         |

Schema is created and evolved with `alembic upgrade head`, not `create_all`.

---

## 3. API (versioned under `/api/v1`)

| Method | Path                     | Notes                                   |
| ------ | ------------------------ | --------------------------------------- |
| GET    | `/health`                | App + database status; no infra details |
| POST   | `/auth/register`         | Creates user (201); generic conflict     |
| POST   | `/auth/login`            | Starts session; generic failure message  |
| POST   | `/auth/logout`           | Revokes session (204); CSRF required     |
| GET    | `/auth/me`               | Current user's public profile            |
| GET    | `/users/me`              | Current user's public profile            |
| PATCH  | `/users/me`              | Display name only; CSRF required         |
| POST   | `/incidents`             | Create (201); CSRF required              |
| GET    | `/incidents`             | List **own** incidents (filter/paginate) |
| GET    | `/incidents/{id}`        | Fetch own incident                       |
| PATCH  | `/incidents/{id}`        | Update own incident; CSRF required       |
| DELETE | `/incidents/{id}`        | Delete own incident (204); CSRF required |

Errors share one envelope: `{"error": {"code", "message", "details"?}}`.

---

## 4. Security measures

- **Argon2id** password hashing; hashes are never returned by the API.
- **Opaque server-side sessions:** random 48-byte token in an HttpOnly cookie;
  only its SHA-256 hash is persisted.
- **No tokens in `localStorage`.**
- **CSRF defence:** origin verification + double-submit CSRF cookie echoed in
  `X-CSRF-Token` on all state-changing requests.
- **Cookie hardening:** `HttpOnly`, environment-aware `SameSite`, `Secure`
  forced on in production.
- **Expiration + server-side revocation** of sessions (logout revokes).
- **No account enumeration:** one generic login message; dummy Argon2 verify on
  unknown emails to blunt timing differences.
- **CORS** restricted to the single configured origin; never wildcard + creds.
- **Ownership isolation:** other users' incidents return `404`, not `403`.
- **Safe errors/logging:** no stack traces or SQL to clients; logs exclude
  bodies, tokens, and incident descriptions.
- **Rate limiting** on authentication endpoints (in-process sliding window).

---

## 5. Validation results

| Check                                     | Result                                             |
| ----------------------------------------- | -------------------------------------------------- |
| Backend starts                            | ✅ Uvicorn on `127.0.0.1:8000`                     |
| PostgreSQL connectivity                   | ✅ `/api/v1/health` → `{"status":"ok","database":"ok"}` |
| Alembic migration applied                 | ✅ 7 tables + `alembic_version` created            |
| API docs load                             | ✅ `/docs` and `/openapi.json` → 200               |
| Unauthorized access blocked               | ✅ `/incidents`, `/auth/me` → 401                  |
| Origin check on state-changing requests   | ✅ register without `Origin` → 403                 |
| Ownership isolation                       | ✅ covered by tests (404 for others' incidents)    |
| Passwords hashed                          | ✅ DB stores `$argon2id$…`                          |
| Logout revokes session                    | ✅ live replay of old cookie → 401 after logout    |
| Automated tests                           | ✅ **38 passed** (`pytest`)                        |
| Frontend typecheck                        | ✅ `npm run typecheck` clean (no `any`)            |
| Frontend build                            | ✅ `npm run build` — 17 routes generated           |
| Secrets not committed                     | ⚠️ See note below                                  |

**Note on version control.** This project directory is **not** currently a Git
repository, so there is no commit history to audit. Both the root `.gitignore`
and `backend/.gitignore` exclude `.env` (and `.venv/`, caches), and only
`.env.example` with placeholder values is kept — verified by inspection.

**Environment.** PostgreSQL runs as an isolated Docker container
(`kelela-postgres`, `postgres:16-alpine`, `127.0.0.1:5436`) with a generated
password and a named volume. Tests use a separate `kelela_test` database that
the suite creates automatically and rolls back after each test.

---

## 6. Scope compliance (explicitly NOT implemented)

Per the strict scope limit, this phase contains no AI threat analysis, LLM
integration, speech transcription, image hashing, evidence uploads, evidence
encryption vault, PDF export, Telegram bot, external service integrations, or
production deployment.

---

## 7. Known limitations

- Not production-hardened: no TLS, reverse proxy, or deployment config; no
  security certification is claimed.
- Rate limiting is per-process and resets on restart.
- Audit events are ordinary rows — not yet tamper-evident or immutable.
- Evidence records are metadata only; no files are stored or verified.
- Incident notes are modelled but not yet exposed via the API.
- The frontend still uses local mock data; integration is a later step.

---

## 8. Next phase (suggested)

1. Incident notes + timeline API.
2. Evidence metadata API (still no file storage) with integrity-hash design.
3. Frontend integration using `src/lib/api.ts` (replace mock auth/data).
4. Structured, tamper-evident audit logging.
5. Deployment hardening (HTTPS, trusted proxy, distributed rate limiting,
   secret management).

---

## 9. Quickstart

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env            # then set DATABASE_URL and SECRET_KEY
alembic upgrade head
uvicorn app.main:app --reload --port 8000   # docs at /docs
pytest                                      # isolated test suite
```

See `backend/README.md` for full details.
