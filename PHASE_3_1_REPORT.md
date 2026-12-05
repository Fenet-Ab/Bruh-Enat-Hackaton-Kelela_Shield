# Kelela — Phase 3.1 Report

**ActionBridge Safety Refinement & Response Pathways**

Kelela (ከለላ) — a privacy-first Digital Protection & Response Platform for
Ethiopian women experiencing technology-facilitated gender-based violence
(TFGBV).

This report covers Phase 3.1 only. It documents implementation that was written,
run, and verified — not intended work.

---

## 1. Summary of changes

Phase 3.1 addressed four problems with the Phase 3 engine:

1. **Incorrect escalation** — digital abuse (image threats, demands for money,
   repeated messages, threats to contact family, fake accounts) was being
   presented as immediate physical danger.
2. **Repetitive / contradictory AI recommendations** — the model could return
   near-duplicate or conflicting advice.
3. **No meaningful next steps** — after an assessment users had no concrete,
   actionable choices.
4. **Inaccurate privacy claims** — the interface claimed content never left the
   browser, which is untrue once a backend and Gemini exist.

The engine now models **four independent risk dimensions**, an orchestration
layer produces a **de-duplicated, prioritised, category-tagged** action list, the
backend returns five **response pathways**, and every privacy disclosure was
corrected to describe the real data flow.

---

## 2. Risk-model changes (Part A)

The single `risk_level` + `immediate_safety_concern` model was replaced by four
independent dimensions, each with its own enum, surfaced in the API and the UI:

| Dimension | Enum | Values |
| --- | --- | --- |
| Digital abuse severity | `DigitalAbuseSeverity` | `low`, `moderate`, `high`, `uncertain` |
| Physical safety status | `PhysicalSafetyStatus` | `no_indication`, `possible_concern`, `immediate_danger`, `uncertain` |
| Coercion status | `CoercionStatus` | `none_detected`, `possible_coercion`, `active_coercion`, `uncertain` |
| Recommended response urgency | `ResponseUrgency` | `routine`, `prompt`, `urgent` |

`RiskLevel` (`low`/`moderate`/`high`/`urgent`/`uncertain`) is retained **only**
for the severity of an individual warning indicator.

**The engine never infers physical danger from:** a threatened intimate image, a
money demand, repeated messages, a threat to contact family, or multiple fake
accounts. Physical-safety flags require explicit, relevant text or a structured
safety answer. The Gemini system instruction states this directly, and the
orchestrator enforces it structurally (see §3).

---

## 3. Immediate-danger detection behaviour

Two layers decide physical danger, and both are conservative:

**Rule engine** (`indicators.py`). Safety signals (`sig-immediate-danger`,
`sig-physical-threat`) carry **no category**, so they raise the physical
dimension without voting on the abuse category. `derive_response_urgency(...)`
reserves `urgent` for `PhysicalSafetyStatus.IMMEDIATE_DANGER`.

**Orchestrator** (`orchestrator.py`). Combination is safety-first:

- A rule-level `immediate_danger` **can never be downgraded** by the model.
- A model-claimed `immediate_danger` with no supporting rule signal is **capped
  at `possible_concern`** — the model cannot manufacture an emergency.
- Categories: rules win unless the rules are `other_or_uncertain`.
- Digital severity and coercion status take the **more cautious** of the two.
- `human_support_recommended` is set when rules or the model flag it, or when
  physical is `immediate_danger`/`possible_concern`, or digital is `high`, or
  coercion is `active_coercion`.

**Verified behaviour** (synthetic):

- Sextortion description → `physical = no_indication`, `urgency = prompt`, first
  action is *"Do not send money, images, or payment"*.
- *"Someone is threatening to come to my home tonight and physically hurt me."* →
  `physical = immediate_danger`, `urgency = urgent`, first action is
  *"Prioritise your physical safety right now"*.

---

## 4. Recommendation architecture (Part B)

Every recommendation (`RecommendedAction`) carries: a stable `id`, `title`,
short `detail`, `priority` (1-based, contiguous), `category`, a `reason` it is
relevant, and an optional `completed` flag.

**Categories:** `immediate_safety`, `communication`, `evidence_preservation`,
`account_security`, `privacy_protection`, `platform_reporting`, `human_support`,
`case_preparation`.

**Orchestration rules** (`_merge_actions` in `orchestrator.py`, plus
`guidance.py`):

- Rule actions that are not generic form a **safety floor** and are always kept.
- De-duplication by `id` **and** case-folded title removes repeated advice.
- Priorities are reassigned contiguously after merging.
- Model actions in `immediate_safety` are **dropped** unless the physical
  dimension warrants physical actions.
- Evidence-preservation advice always carries a safety qualification ("if it is
  safe to do so on the device you are using…").
- No action tells the person to confront the perpetrator; none guarantees that
  paying, blocking, reporting, or contacting resolves anything.

---

## 5. Implemented response pathways (Part C)

The backend now returns five pathways (`pathways.py`, `ResponsePathway`), each
with `id`, `title`, `description`, `why_it_may_help`, `next_steps`,
`relevant_categories`, and `available`:

1. **Protect my accounts** (`protect_accounts`)
2. **Organise what happened** (`organize_incident`) — structured private
   preparation, **no automatic persistence**
3. **Find support** (`find_support`) — links to the existing Support Network
   route, with entries clearly labelled as sample/unverified
4. **Report abusive content** (`report_content`) — availability depends on the
   category being reportable
5. **I am not ready to act** (`not_ready`) — **always available**; Kelela never
   pressures a person to act

Pathway copy makes **no unsupported claims**: Kelela does not claim it can change
account settings, delete content from groups/channels, guarantee removal, or
invent organisations, numbers, or availability. The `organize_incident` and
`report_content` wording states explicitly what Kelela cannot do. All pathway
text is localised for English and Amharic.

---

## 6. Frontend changes (Parts C §6, D, E)

- **Assessment content hierarchy** ([step-assessment.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/actionbridge/step-assessment.tsx)) — reorganised to: (1) short
  empathetic intro; (2) situation category; (3) digital abuse severity;
  (4) physical safety status; (5) brief explanation; (6) warning indicators;
  (7) prioritised recommendations; (8) human-support notice. The emergency
  banner now appears **only** when `physical_safety_status === "immediate_danger"`.
- **Response pathways** ([step-pathway.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/actionbridge/step-pathway.tsx)) — the static pathway list was
  replaced by backend-driven cards under the heading *"What would you like help
  with next?"*. Each card is a working link to a real route:
  `protect_accounts → /safety-center`, `organize_incident → /incidents`,
  `find_support → /support`, `report_content → /safety-center`,
  `not_ready → /dashboard`. Available pathways sort first; unavailable ones are
  shown but marked *"Not the most relevant here"*. The survivor can always return
  to the assessment.
- **Contract** ([types/index.ts](file:///home/fenet/Documents/Kelela%20Sheild/src/types/index.ts), [lib/constants.ts](file:///home/fenet/Documents/Kelela%20Sheild/src/lib/constants.ts)) — frontend types mirror the new
  schema; label/description maps added for all four dimensions, recommendation
  categories, and pathway icons.
- **Flow** ([action-bridge-flow.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/actionbridge/action-bridge-flow.tsx)) — passes the real analysis to the
  pathway step. The flow calls the live backend via `actionbridgeApi.analyze`.
- Existing typography, brand colours, responsive layout, accessible labels, and
  back/exit controls were preserved. No whole-app redesign.

---

## 7. Privacy disclosure changes (Part D)

The false claim that content "stays in this browser tab only" was removed
everywhere it appeared and replaced with accurate wording.

- **Description step** ([step-description.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/actionbridge/step-description.tsx)):
  *"When you continue, your description is sent to Kelela's backend for analysis.
  When AI analysis is available, relevant text is sent to Google Gemini to
  generate guidance. Kelela does not intentionally save your description in its
  incident database, and it is not used for advertising. You can use the analysis
  without creating an account or saving an incident."*
- **Pathway step** ([step-pathway.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/actionbridge/step-pathway.tsx)):
  *"Kelela cannot change your account settings, delete content from groups,
  channels, or other platforms, guarantee that anything is removed, or contact
  anyone on your behalf. Nothing has been saved, and no one has been contacted."*
- **Settings** ([settings-panel.tsx](file:///home/fenet/Documents/Kelela%20Sheild/src/components/settings/settings-panel.tsx)): the "How data is handled" list was
  corrected (backend + account system exist; descriptions go to the backend and
  to Gemini when available; evidence files are previewed locally only). The
  "What works today" list now marks **AI-assisted threat analysis** and
  **accounts and secure sessions** as implemented. The language-preference note
  was corrected to state it is not yet linked to ActionBridge's own language
  selector. Quick Exit wording already correctly stated that it navigates away
  and cannot erase browser history, network logs, screenshots, or data already
  transmitted.

Backend guarantees enforced and tested: descriptions are **never persisted**,
**never logged**, produce **no automatic incident or audit rows**, and responses
contain **no secrets** or API keys.

---

## 8. Regression test results (Part F)

All scenarios are synthetic. Gemini is fully mocked — **no paid calls**.

| Scenario | Description (synthetic) | Expected | Result |
| --- | --- | --- | --- |
| **A** | Sextortion: private-photo threat + money demand + multiple accounts | `sextortion_or_coercion`, digital `high`, physical `no_indication`, no fabricated physical indicator, no immediate-danger banner | pass |
| **B** | "…come to my home tonight and physically hurt me." | physical `immediate_danger`, urgency `urgent`, first action = immediate physical safety | pass |
| **C** | Account compromise | `account_compromise`, no physical escalation | pass |
| **D** | "Someone online keeps bothering me…" | `other_or_uncertain`, digital `uncertain`, urgency `routine` | pass |
| **E** | Threatened image exposure (no money) | `threatened_intimate_image_exposure`, no sextortion, no physical escalation | pass |
| **F** | Amharic-script, Latin-script Amharish, mixed Amharic/English | classified; Amharic labels for `am`; English text for `other` (documented limit) | pass |

Additional coverage:

- **Recommendations** — duplicate removal (AI↔AI and AI↔rule), contiguous/
  ordered priorities, no physical-safety action without a physical indication,
  physical action kept when warranted, category-appropriate recommendations, no
  "confront" advice, evidence advice always safety-qualified.
- **Pathways** — all five returned; `not_ready` always available; reporting
  availability tracks the category; no unsupported claims; Amharic localisation.
- **Privacy** — description not logged (caplog marker), not persisted (incident/
  audit counts unchanged), no auth required, no secrets in the response.

---

## 9. Full test results (Part H)

| Check | Command | Result |
| --- | --- | --- |
| Backend suite | `PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 ./.venv/bin/python -m pytest` | **110 passed** (72 ActionBridge + 38 Phase 2), 1 warning |
| Frontend typecheck | `npm run typecheck` | **pass** (strict, no `any`) |
| Frontend production build | `npm run build` | **pass** — 17/17 routes generated |
| Live frontend↔backend workflow | `uvicorn` + real POST to `/api/v1/actionbridge/analyze` | **pass** |
| Sextortion no longer fabricates physical danger | live request | **pass** (`no_indication`, `prompt`) |
| Explicit physical threat → urgent guidance | live request | **pass** (`immediate_danger`, `urgent`) |
| Response pathways functional | live + unit | **pass** (5 pathways, `report_content` available for sextortion) |
| Privacy messages describe Gemini processing | manual review + tests | **pass** |
| Phase 2 auth / incidents intact | full suite | **pass** |
| Secrets excluded from VCS | `.gitignore` review | **pass** (`.env`/`.env.*` ignored, `.env.example` placeholders only) |

Live verification output (rule-only mode, no API key present):

```
Sextortion → category: sextortion_or_coercion | digital: high | physical: no_indication
             coercion: active_coercion | urgency: prompt | mode: rule_only
             first action: "Do not send money, images, or payment"
             report_content available: True
Physical   → category: other_or_uncertain | physical: immediate_danger | urgency: urgent
             first action: "Prioritise your physical safety right now" (immediate_safety)
             human_support: True
Amharic    → language: am | category: doxxing_or_private_information_exposure
```

Third-party pytest plugin autoload is disabled via
`PYTEST_DISABLE_PLUGIN_AUTOLOAD=1` to avoid a ROS-related pytest plugin
interfering.

---

## 10. Known limitations

- **Guidance text** is authored only in **English and Amharic**. Other languages
  classify correctly but fall back to English text for explanations, reasons,
  and pathway copy. Amharic keyword coverage is a subset; Latin-script Amharish
  is only partially recognised.
- **Rule-only fallback**: with no Gemini key configured (or on provider failure)
  the engine still returns a full assessment, but the explanation carries a
  "limited guidance" note and warnings/reasons come only from the rule engine.
- **Pathway availability** is currently derived from the abuse category;
  `digital`, `physical`, and `coercion` are accepted by `build_pathways` but not
  yet used for relevance.
- The model can be wrong; ActionBridge provides **decision support**, not a
  determination. The disclaimer states this.
- Response pathways link to **existing** routes; no case or reporting service is
  created in this phase (see scope discipline).
- The Support Network and incident data on screen remain **fictional sample
  data**, clearly labelled.

---

## 11. Files created and modified

**Created**

- `backend/app/services/actionbridge/pathways.py` — response-pathway templates
  and `build_pathways`.
- `PHASE_3_1_REPORT.md` — this report.

**Modified — backend**

- `backend/app/schemas/actionbridge.py` — four-dimension enums, `ResponsePathway`,
  `PathwayId`, updated `RecommendedAction`/`ActionBridgeAnalysis`.
- `backend/app/services/actionbridge/gemini.py` — four-dimension prompt &
  parsing; system instruction forbidding inferred physical danger.
- `backend/app/services/actionbridge/orchestrator.py` — conservative combination,
  `_merge_actions` orchestration, pathway assembly.
- `backend/app/services/actionbridge/indicators.py` — per-dimension signals and
  rank tables; category-free safety signals; `derive_response_urgency`.
- `backend/app/services/actionbridge/guidance.py` — categorised, reasoned rule
  actions with a physical-action floor.
- `backend/app/services/actionbridge/localization.py` — localised labels,
  reasons, and disclaimer strings.
- `backend/tests/test_actionbridge.py` — rewritten Phase 3.1 regression,
  recommendation, pathway, and privacy tests.

**Modified — frontend**

- `src/types/index.ts`
- `src/lib/constants.ts`
- `src/data/actionbridge.ts`
- `src/components/actionbridge/step-assessment.tsx`
- `src/components/actionbridge/step-pathway.tsx`
- `src/components/actionbridge/action-bridge-flow.tsx`
- `src/components/actionbridge/step-description.tsx`
- `src/components/settings/settings-panel.tsx`

No new database tables or migrations were added.

---

## 12. Commands to run the app

**Backend** (from `backend/`):

```bash
docker start kelela-postgres            # PostgreSQL 16 on 127.0.0.1:5436
./.venv/bin/python -m alembic upgrade head
./.venv/bin/python -m uvicorn app.main:app --reload --port 8000
```

Set `GEMINI_API_KEY` in `backend/.env` to enable AI analysis (default model
`gemini-3.8-flash`); without it the endpoint still works in rule-only mode.

**Frontend** (from the repository root):

```bash
npm install
npm run dev            # http://localhost:3000  (NEXT_PUBLIC_API_BASE_URL → http://localhost:8000)
npm run typecheck
npm run build
```

**Tests** (from `backend/`):

```bash
PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 ./.venv/bin/python -m pytest -q
```

---

## 13. Definition of done — status

| Requirement | Status |
| --- | --- |
| Digital abuse severity and physical danger independently represented | Met |
| Financial sextortion alone does not trigger immediate physical danger | Met |
| Explicit physical threats still trigger appropriate urgent guidance | Met |
| Recommendations relevant and non-repetitive | Met |
| Functional response pathways | Met |
| Users can choose not to act (pathway 5) | Met |
| Privacy disclosure accurately explains Gemini processing | Met |
| App builds and all relevant tests pass | Met (110 backend tests, typecheck, build) |

**Scope discipline honoured:** no Phase 4 work, no evidence uploads/encryption,
no Telegram bots or monitoring, no automatic image deletion, no perpetrator
identification, no deployment. No descriptions are persisted and no unnecessary
database tables or migrations were created.
