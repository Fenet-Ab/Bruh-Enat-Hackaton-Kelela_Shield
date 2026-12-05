# Kelela (ከለላ) — Phase 4 Report

**Phase 4: Survivor-Controlled Case Management & Preparation ("Kelela Case")**

This document reports only what was actually implemented and tested in Phase 4.
Kelela Shield (the automated protection layer) remains a separate, upcoming
phase and was **not** built here.

---

## 1. What was implemented

An authenticated user can now, entirely under their own control:

1. Complete an ActionBridge assessment and, from the response-pathway step,
   **choose to save it as a case** through an explicit consent + preview flow.
2. Create a case manually (title, category, optional description, optional
   start date).
3. List, search, and filter their cases by status and category.
4. Open a case and work across five sections: **Overview, Timeline, Private
   notes, Evidence register, Case report**.
5. Record a chronological timeline (event date kept separate from entry date;
   unknown dates allowed and never guessed).
6. Keep private notes (create, edit, delete).
7. Register **evidence metadata only** (no uploads): title, type, short
   description, believed date, optional original-location reference, optional
   SHA-256 hash, optional link to a timeline event.
8. Generate a structured **case report**, preview it, choose whether to include
   private notes, and **export** it as a local file.
9. Edit a case (title, category, status, priority, date, description) and
   delete a case (with an explicit confirmation).

The backend for Phase 4 already existed and was verified; the main work in this
session was **connecting the real frontend to the backend** and adding the
consent-driven case-creation flow.

---

## 2. Database changes

One Alembic migration was added:
`backend/alembic/versions/8f3a1c2b7d10_phase_4_case_management.py`
(revises the Phase 2 `initial_schema`).

- **New table `incident_events`** — the timeline. Columns: `incident_id`
  (FK, `ON DELETE CASCADE`), `user_id` (FK, `ON DELETE CASCADE`), `title`,
  `description`, `occurred_at` (nullable = unknown date), `id`, `created_at`,
  `updated_at`. Indexed on `incident_id` and `user_id`.
- **`incidents`** — added `incident_date` and optional ActionBridge snapshot
  columns: `assessment_category`, `digital_abuse_severity`,
  `physical_safety_status`, `coercion_status`, `response_urgency`,
  `assessment_mode`.
- **`incident_status` enum** — added the `archived` value.
- **`incident_notes`** — added `updated_at` (notes are now editable).
- **`evidence_records`** — restructured from file-upload metadata into a
  metadata-only register: dropped `filename`, `content_type`, `file_size`,
  `integrity_hash`, and the old multi-value verification enum; added `title`,
  a new `evidence_type` enum (`screenshot`, `message_export`, `audio`,
  `document`, `link`, `note`, `other`), `description`, `occurred_at`,
  `timeline_event_id` (FK to `incident_events`, `ON DELETE SET NULL`),
  `original_location`, `sha256_hash`, a single-state `verification_status`
  (`unverified`), and `updated_at`.

A `downgrade()` path exists. The `archived` enum value is intentionally left in
place on downgrade (PostgreSQL cannot remove enum values); this is documented
in the migration.

No Phase 2 tables were duplicated — case management reuses `incidents`,
`incident_notes`, `evidence_records`, and `audit_events`.

---

## 3. Backend architecture

Modular, ownership-scoped, built on Phase 2 primitives (auth, sessions, CSRF,
cookies).

**Models** (`backend/app/models/`)
- `incident.py` — the central case record, with enums `IncidentCategory`,
  `IncidentStatus` (including `archived`), `IncidentPriority`, and cascade
  relationships to events/notes/evidence.
- `incident_event.py`, `incident_note.py`, `evidence_record.py` — timeline,
  notes, and metadata-only evidence.

**Schemas** (`backend/app/schemas/`) — Pydantic v2 with validators:
- `incident.py` — create/update/read; create accepts the optional assessment
  snapshot fields.
- `timeline.py`, `note.py`, `evidence.py` — CRUD payloads; evidence validates
  the SHA-256 digest (`^[a-fA-F0-9]{64}$`, lowercased on save).
- `report.py` — the structured `CaseReport`.

**Services** (`backend/app/services/`) — all ownership-scoped; a resource that
is not the caller's raises `NotFoundError` (mapped to **404**, never 403):
- `incident_service.py`, `timeline_service.py` (ordered by `occurred_at` with
  unknown dates last, then insertion order), `note_service.py`,
  `evidence_service.py`, `report_service.py`.

**Routes** (`backend/app/api/routes/`), all under `/api/v1`:
- `incidents.py` — `POST/GET/GET{id}/PATCH{id}/DELETE{id}`
- `timeline.py` — `POST/GET/PATCH{event}/DELETE{event}` under
  `/incidents/{id}/timeline`
- `notes.py` — CRUD under `/incidents/{id}/notes`
- `evidence.py` — CRUD under `/incidents/{id}/evidence`
- `reports.py` — `POST /incidents/{id}/report` (preview, no CSRF, never
  persisted or audited) and `POST /incidents/{id}/report/export` (CSRF +
  non-sensitive `report.exported` audit event).

State-changing routes depend on `enforce_csrf` (origin check + double-submit
token) and `enforce_case_rate_limit`. Auth uses opaque server-side sessions in
HttpOnly cookies; nothing is stored in `localStorage`.

---

## 4. Frontend changes

Next.js App Router + TypeScript (strict, no `any`), talking to the backend via
the existing typed client in `src/lib/api.ts`.

**Pages**
- `src/app/(app)/incidents/page.tsx` — now renders the real `CaseDashboard`
  (sample data and the "sample" tag removed from this workflow).
- `src/app/(app)/incidents/[id]/page.tsx` — now a real client workspace
  (`CaseWorkspace`), replacing the previous sample-data detail page.

**New / wired components** (`src/components/incidents/`)
- `case-dashboard.tsx` — real list with search + status/category filters,
  empty/loading/error states, and a "New case" dialog. (Now imported.)
- `case-workspace.tsx` — the case header (status/priority/reference, dates),
  tab navigation (Overview, Timeline, Private notes, Evidence register, Case
  report), the Overview (description + assessment snapshot + next steps), case
  **edit** dialog, and **delete** confirmation. Ownership is enforced by the
  backend; a missing/other-user case shows a neutral "not found" state.
- `case-timeline.tsx`, `case-notes.tsx`, `case-evidence.tsx` — the timeline,
  private-notes, and evidence-register interfaces (previously built, now wired
  into the workspace). The evidence interface shows the exact notice:
  *"Your original files are not uploaded or stored by Kelela in this version.
  This register only organizes information about evidence you keep separately."*
- `case-report.tsx` — the case report interface: include-notes toggle, generate
  preview, export, and a full preview rendering the case summary, the
  AI-assisted assessment (labelled), description, timeline, evidence register,
  optional private notes, disclaimer, and limitations.

**ActionBridge** (`src/components/actionbridge/`)
- `step-pathway.tsx` — the `organize_incident` pathway now opens a consent flow
  instead of a plain link.
- `create-case-dialog.tsx` (new) — "Save this assessment as a case?": explains
  what will be saved, shows the assessment snapshot, lets the user set a title,
  category, and optional description, and creates the case **only after explicit
  confirmation**. The walked-through description is **not** carried over
  automatically. Unauthenticated users are offered a sign-in link.

---

## 5. Security and privacy decisions

- **Explicit consent before saving.** ActionBridge analysis remains
  non-persistent. Nothing is written until the user confirms in the case-creation
  dialog.
- **Data minimisation.** No perpetrator identity is required. No intimate or
  sexual images are involved. Evidence is metadata only.
- **No uploads.** There is no upload endpoint or file/binary storage anywhere in
  the evidence register.
- **Ownership isolation.** Every case endpoint is owner-scoped; another user's
  resource returns **404**, not 403, so its existence is not revealed.
- **CSRF + origin.** State-changing requests require the double-submit CSRF
  token and a trusted `Origin`; CORS uses the configured frontend origin with
  credentials (no wildcard).
- **No sensitive logging.** The request logger records method, path, status, and
  timing only — never bodies or user content. Report preview is not audited;
  only export records a content-free `report.exported` event.
- **Private notes stay private.** Notes are excluded from reports unless the
  user explicitly includes them; the choice is reflected in `notes_included`.
- **No auto-contact, no auto-share.** Kelela never contacts anyone or shares a
  report; export is a local download and is not the same as sharing.

---

## 6. Report generation and export

- `POST /incidents/{id}/report` builds a **preview** and persists nothing.
- The report distinguishes **user-provided** content from **AI-assisted**
  content: the assessment section carries `origin: "ai_assisted"` and is labelled
  as decision support. Dates and events are never invented; timeline entries with
  an unknown date render without a date (`occurred_known: false`).
- `POST /incidents/{id}/report/export` rebuilds the same report, records the
  non-sensitive `report.exported` audit event, and returns the report.
- The frontend serialises the exported report to a human-readable `.txt` file
  named after the case reference and triggers a local download.

Disclaimer and limitations are always included (not legal advice; not a court
filing; no authenticity/admissibility claim for hashes; assessments are
automated guidance, not findings).

---

## 7. Tests and actual results

**Backend** — `backend/tests/test_case_management.py` (28 test functions) covers
the Phase 4 requirements: case created from an assessment, manual case creation,
status listing/filtering, archiving, chronological timeline ordering with
unknown dates last, timeline edit/delete, cross-user isolation, notes CRUD,
evidence CRUD, SHA-256 validation, timeline-link validation, absence of any
upload endpoint, report sections, notes excluded by default / included on
request, content-free export audit, and cascading deletes.

Command and result (PostgreSQL started via the `kelela-postgres` container):

```
PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 ./.venv/bin/python -m pytest -q
# 138 passed, 1 warning
```

**Frontend**

```
npm run typecheck   # tsc --noEmit → exit 0, no errors
npm run build       # next build   → exit 0, compiled successfully
```

The build produced 13 routes, including `/incidents` (static) and
`/incidents/[id]` (dynamic).

**Live backend smoke (credential-free)**

```
GET /api/v1/health → {"status": "ok", "app": "Kelela", "database": "ok"}
```

The OpenAPI document lists exactly the case routes the frontend calls:
`/incidents`, `/incidents/{id}`, and the `timeline`, `notes`, `evidence`,
`report`, and `report/export` sub-paths.

**Not run:** an automated browser (end-to-end) test. Verification of the UI was
by type-check, production build, correct API contract wiring, and the backend
suite. A short manual walkthrough in a browser is still recommended (below).

---

## 8. UI description (states)

- **Cases list** — header with a "New assessment" action and a calm privacy
  notice; search box; status and category filters; "N cases in your workspace".
  Cards show status, title, description excerpt, category, created date, and the
  case reference (`KC-XXXXXXXX`).
- **New case / Edit case dialogs** — accessible labels, native dialog focus
  handling, "Not yet categorised is fine" helper text.
- **Case workspace** — status/priority badges and reference, title, category,
  start/created/updated dates, "Edit case" and "Delete case" actions, and a tab
  bar (Overview, Timeline, Private notes, Evidence register, Case report).
- **Overview** — the description in the user's words, a labelled "Assessment
  snapshot" when one was saved, and a next-steps card.
- **Timeline** — add/edit/delete events; each shows "Happened on …" or "Date not
  recorded" plus "Entered …".
- **Private notes** — a private notice, add box, and inline edit/delete.
- **Evidence register** — the exact no-upload notice, add/edit/delete entries,
  optional link to a timeline event, optional original-location, optional
  SHA-256 with inline validation.
- **Case report** — include-notes toggle (off by default), "Generate preview",
  "Export report", and a rendered preview with summary, assessment, description,
  timeline, evidence, optional notes, disclaimer, and limitations.

---

## 9. Known limitations

- No automated browser E2E test was run; the UI was verified by build,
  type-check, and contract review.
- The `archived` status enum value cannot be removed on migration downgrade
  (documented, intentional).
- The Phase 1 demo pages (`/dashboard`, `/evidence`) still use local sample
  data; they are outside the Phase 4 case-management workflow and were left
  unchanged to avoid regressions. Some now-unused Phase 1 sample components
  (`incident-workspace.tsx`, `incident-timeline.tsx`, `notes-panel.tsx`,
  `action-plan-list.tsx`) remain in the tree but are no longer part of the case
  workflow.
- Report export is a local text download; there is no integrated delivery or
  sharing mechanism (by design for this phase).

---

## 10. Excluded features (per scope)

No Telegram bots; no automatic deletion; no reverse image search; no
intimate-image storage; no automatic perpetrator identification; no automated
reporting or sharing; no evidence uploads or cloud storage; no end-to-end
encryption claims; no legal or court claims; no production deployment.
**Kelela Shield remains a separate, upcoming phase.**
