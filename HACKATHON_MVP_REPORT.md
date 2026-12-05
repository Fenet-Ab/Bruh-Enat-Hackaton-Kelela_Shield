# Kelela Shield — Hackathon MVP Report (BRUH-Enat 2026, Track 03)

Privacy-first support for people facing technology-facilitated abuse.
Frontend: Next.js (App Router, TypeScript strict). Backend: FastAPI.

---

## 1. Files created / modified

### Created
| File | Purpose |
| --- | --- |
| [phash.ts](file:///home/fenet/Documents/Kelela%20Sheild/src/lib/phash.ts) | Client-side 64-bit DCT perceptual hash ("Image DNA"). No upload. |
| [hashes.py](file:///home/fenet/Documents/Kelela%20Sheild/backend/app/api/routes/hashes.py) | Self-contained SQLite `/api/hashes` + `/api/incidents` endpoints with SHA-256 digests. |
| [telegram.py](file:///home/fenet/Documents/Kelela%20Sheild/backend/app/api/routes/telegram.py) | Telegram ShieldBot: honest status, webhook, message classification, demo mode. |
| [image-dna-tool.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/image-dna/image-dna-tool.tsx) | Image DNA UI: local preview, hash, register, Hamming compare, privacy demonstration. |
| [page.tsx (image-dna)](file:///home/fenet/Documents/Kelela%20Sheild/src/app/(app)/image-dna/page.tsx) | `/image-dna` route. |
| [telegram-shieldbot.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/telegram/telegram-shieldbot.tsx) | ShieldBot UI: connection status, config steps, fictional-sample demo inbox. |
| [page.tsx (telegram)](file:///home/fenet/Documents/Kelela%20Sheild/src/app/(app)/telegram/page.tsx) | `/telegram` route. |
| [mvp-overview.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/mvp/mvp-overview.tsx) | Dashboard panel: real hash/incident counts, severity distribution, digest verify, local export. |
| [save-protected-record.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/actionbridge/save-protected-record.tsx) | Saves a sanitised ActionBridge assessment as a protected record (never the raw description). |

### Modified
| File | Change |
| --- | --- |
| [main.py](file:///home/fenet/Documents/Kelela%20Sheild/backend/app/main.py) | Mounted the `hashes` and `telegram` routers at `/api`. |
| [.env.example](file:///home/fenet/Documents/Kelela%20Sheild/backend/.env.example) | Documented `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `MVP_DATABASE_PATH`. |
| [constants.ts](file:///home/fenet/Documents/Kelela%20Sheild/src/lib/constants.ts) | Added "Image DNA" and "Telegram ShieldBot" navigation items. |
| [dashboard/page.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/app/(app)/dashboard/page.tsx) | Embedded the live `MvpOverview` and the Image DNA quick link. |

No existing ActionBridge, auth, or case-management code was changed in behaviour. All work is additive.

---

## 2. Startup commands

### Backend (FastAPI)
```bash
cd "backend"
.venv/bin/uvicorn app.main:app --reload --port 8000
```
API docs: http://127.0.0.1:8000/docs

### Frontend (Next.js)
```bash
npm run dev
```
App: http://localhost:3000

The frontend targets `http://localhost:8000` by default (`NEXT_PUBLIC_API_BASE_URL` overrides it).

---

## 3. Required environment variables

Defined in `backend/.env` (copy from `backend/.env.example`). No secrets are hardcoded.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL URL (authenticated Phase 2/4 API). |
| `SECRET_KEY` | Yes | ≥32 chars; validates at startup. |
| `FRONTEND_ORIGIN` | Yes | CORS origin, e.g. `http://localhost:3000`. |
| `GEMINI_API_KEY` | Optional | Without it ActionBridge returns clearly-labelled rule-only guidance. |
| `TELEGRAM_BOT_TOKEN` | Optional | Without it the ShieldBot runs in honest **demo mode**. |
| `TELEGRAM_WEBHOOK_SECRET` | Optional | Verified against `X-Telegram-Bot-Api-Secret-Token`. |
| `MVP_DATABASE_PATH` | Optional | SQLite file for `/api`; defaults to `backend/kelela_mvp.db`. |

---

## 4. Working demo sequence (≈3 minutes)

1. **Dashboard** (`/dashboard`) → "Your protected records" shows live counts: registered image hashes, incident records, Telegram status, and a severity distribution. This reads the real API.
2. **Image DNA** (`/image-dna`) → choose an image. It is hashed **locally** (canvas); the preview and 16-char hash appear. The panel "What the server receives" shows the exact `{phash, label}` payload — no image bytes. Register the hash, choose a second image, and watch the Hamming distance / similarity result (labelled a *signal, not proof*).
3. **ActionBridge** (`/actionbridge`) → describe a situation → assessment (category, severity, urgency, sanitised explanation, actions) → response pathway step → **"Save a protected record"**. This stores only the sanitised assessment + a SHA-256 digest.
4. **Back to Dashboard** → the new record appears with its severity, timestamp, and digest. Click **Verify digest** (matches) and **Export summary (.txt)** (downloaded locally).
5. **Telegram ShieldBot** (`/telegram`) → status honestly reads **"Demo mode — not connected"** (no token set). Pick a fictional sample → the reply shows the categorised assessment, a 3-step checklist, and the limits. The forwarded-origin behaviour is explained (anonymous forwards reveal nothing).
6. **Quick Exit** (top bar) → jumps to a neutral "Reading list" page and clears local demo state.

---

## 5. Genuinely working features

- **Client-side Image DNA hashing** — real DCT perceptual hash (32×32 grayscale, 8×8 low-frequency coefficients, median threshold → 64 bits). Image never leaves the browser; object URLs revoked on leave.
- **`/api/hashes`** (create/list) and **`/api/hashes/compare`** (Hamming distance, configurable threshold).
- **`/api/incidents`** (create/list/get) with input validation (Pydantic), a **SHA-256 integrity digest** over a canonical payload, and **`/api/incidents/{id}/verify`**.
- **ActionBridge → protected record** flow that persists only the sanitised output (never the raw description).
- **Digest verification and local `.txt` export** on the dashboard.
- **Telegram ShieldBot** endpoint set: real ActionBridge classification for text/forwarded input, voice explicitly reported unsupported, honest live/demo status.
- **Restricted CORS**, env-based config, no hardcoded secrets, no description persistence, no sensitive logging.
- **Accessibility**: semantic landmarks, `aria-live` on hash/status output, keyboard-operable controls, English + Amharic sample, mobile-responsive layout.

## 6. Simulated / incomplete

- **Telegram is not connected** — no `TELEGRAM_BOT_TOKEN` is configured, so the UI clearly states demo mode and uses fictional samples. The webhook code is real and ready; only credentials are missing.
- **The `/api` MVP store is standalone SQLite**, separate from the authenticated PostgreSQL Phase 2/4 API. It is intentionally unauthenticated for the demo; the PostgreSQL API retains real sessions and ownership checks.
- **PDF export** is not implemented; summaries export as local `.txt`.
- **Voice notes are not transcribed** (reported honestly by the bot).
- **Image DNA comparison is a similarity signal**, never a claim that an image was leaked.
- Some dashboard sections still show **fictional sample incidents** (tagged `Sample`) alongside the live records.

## 7. Critical security limitations

- The unauthenticated `/api` endpoints (hashes/incidents) are for demonstration only and must be placed behind authentication before any real use.
- The SHA-256 digest detects **accidental change only**; it does **not** make storage immutable or tamper-proof, and is not court-certified.
- Sessions rely on browser-side cookies; **Quick Exit cannot erase browser history, screenshots, or records already transmitted**.
- When a Gemini key is present, description text is sent to Google for analysis; without it, guidance is rule-based.
- AI output is decision support, **not legal advice or an emergency service**, and can be wrong.
