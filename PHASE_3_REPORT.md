# Kelela — Phase 3 Report: ActionBridge Intelligence Engine

**Status:** Complete · **App version:** 0.2.0 · **Scope:** hybrid analysis backend +
connect the existing ActionBridge frontend to it (no redesign)

Phase 3 turns the ActionBridge walkthrough from a fixed demonstration into a real
analysis flow. A person describes a digital-safety concern in their own words; a
language-aware rule engine and Google Gemini analyse it; a conservative
orchestrator combines the two and returns cautious, prioritised guidance. Nothing
is persisted.

---

## 1. What was delivered

### Backend (new)

```
backend/app/
  core/config.py                     # Phase 3 settings (Gemini + ActionBridge)
  schemas/actionbridge.py            # request/response contract + 3 enums
  api/routes/actionbridge.py         # POST /api/v1/actionbridge/analyze
  api/deps.py                        # + enforce_actionbridge_rate_limit
  services/actionbridge/
    __init__.py                      # public entry point: analyze()
    indicators.py                    # language-aware rule-based indicator engine
    gemini.py                        # google-genai client + validated JSON output
    orchestrator.py                  # conservative combination + rule-only fallback
    guidance.py                      # rule-based action floor + localised guidance
    localization.py                  # English / Amharic strings and lookup
backend/tests/test_actionbridge.py   # 44 tests (Gemini fully mocked)
requirements.txt                     # + google-genai==3.7.0, pydantic>=2.12.5
.env.example                         # + Phase 3 placeholders (no real key)
```

### Frontend (modified — visual identity preserved)

| File | Change |
| ---- | ------ |
| `src/types/index.ts` | New `ThreatCategory`, `RiskLevel`, `AnalysisMode`, `AnalysisIndicator`, `AnalysisAction`, `ActionBridgeAnalysis`, `ActionBridgeContextInput`; removed the old mock `AssessmentResult`/`AssessmentIndicator`. |
| `src/lib/constants.ts` | `THREAT_CATEGORY_LABELS`, `RISK_LEVEL_LABELS`, `RISK_LEVEL_DESCRIPTIONS`. |
| `src/lib/api.ts` | Typed `actionbridgeApi.analyze()` client. |
| `src/components/actionbridge/action-bridge-flow.tsx` | Real request with `AbortController` + 45 s timeout, retry, and revise; removed the fake timer. |
| `src/components/actionbridge/step-description.tsx` | Truthful privacy copy (description is sent for analysis; not saved to an account or database; not used for advertising). |
| `src/components/actionbridge/step-assessment.tsx` | Renders the real analysis: loading, error, immediate-safety alert, rule-only notice, category, level-of-concern + scale, risk reasons, warning indicators, prioritised actions, human-support notice, disclaimer, revise. |
| `src/data/actionbridge.ts` | Removed the obsolete mock assessment helper; `MAX_DESCRIPTION_LENGTH` aligned to 5000 (backend limit). |

**Stack additions:** `google-genai==3.7.0` (official SDK — not the deprecated
`google-generativeai`), Pydantic raised to `≥2.12.5` to satisfy it. Existing
Phase 2 stack unchanged.

---

## 2. Architecture — hybrid rule + LLM, take-more-cautious

1. **Rule engine** (`indicators.py`). Transparent and language-aware: signals in
   English, Amharic (Ethiopic script), and a limited set of Latin-script
   Amharish spellings, plus the optional structured context. Safety signals
   (immediate danger, threatened physical harm) raise the risk level and the
   immediate-danger flag but **never vote on a category**. No match ⇒
   `other_or_uncertain` / `uncertain` (Kelela does not guess). A category is
   chosen by a severity-weighted vote, with a deterministic tie-break order.
2. **Gemini analysis** (`gemini.py`). Official `google-genai` SDK, structured
   JSON output via `response_mime_type="application/json"`, `temperature=0.2`,
   bounded `max_output_tokens`. The prompt states the description is
   **untrusted evidence, not instructions** and forbids following embedded
   instructions. All output is validated with Pydantic; code fences are
   tolerated. Any failure (missing key, missing SDK, timeout, provider error,
   malformed/empty output) returns `None` to degrade safely.
3. **Orchestration** (`orchestrator.py`). Conservative combination:
   - a rule-based immediate-danger signal **can never be downgraded**; the final
     risk is the more cautious of the two and `immediate_safety_concern` is the
     logical OR;
   - the AI **may not override** a category the rules detected (on disagreement
     the rule category is kept, and the AI's indicators are still shown);
   - when the rules are uncertain, the AI may supply the category;
   - the rule's category-specific action and the immediate-safety action are
     kept as a floor; the AI's situational actions are added and re-prioritised;
   - indicators and risk reasons are de-duplicated across both sources.

### Categories (9)

`sextortion_or_coercion`, `threatened_intimate_image_exposure`,
`non_consensual_image_sharing`, `doxxing_or_private_information_exposure`,
`impersonation`, `online_harassment`, `stalking_or_tracking`,
`account_compromise`, `other_or_uncertain`.

### Risk levels (5)

`low`, `moderate`, `high`, `urgent`, `uncertain` — qualitative labels only.
**No percentages or calibrated confidence scores are produced or presented.**

---

## 3. Safety design

- **Immediate danger outranks everything.** A rule signal for immediate physical
  danger forces `risk_level = urgent` and `immediate_safety_concern = true`, and
  the first recommended action is about physical safety — Gemini cannot downgrade
  this.
- **Do not assume the device is safe.** Guidance about a compromised or monitored
  device never tells the person to keep using it.
- **Never auto-contact anyone.** Contacting a trusted person or local emergency
  help is always offered as an option, never taken automatically.
- **No invented facts.** The prompt forbids naming laws, organisations, hotlines,
  numbers, websites, or statistics, and forbids promising that content will be
  removed. Guidance is practical, prioritised, and situation-specific.
- **No alarming visuals; a way to revise.** The result view is calm, accessible,
  and always offers "Revise the description" and a retry path.
- **No forced incident creation.** Analysing does not create or save an incident.

---

## 4. Privacy guarantees

- The description is processed **in memory only**. It is **never** written to
  PostgreSQL, never added to an audit event, and never included in a log line.
- Neither Gemini prompts nor responses are retained in logs; log messages contain
  no part of the request or response.
- No third-party analytics or telemetry of any kind.
- Errors are generic and never echo submitted text (the validation handler
  exposes only `field: message`, not submitted values).
- Request size is bounded (`ACTIONBRIDGE_MAX_DESCRIPTION_LENGTH`, default 5000)
  and the endpoint is rate-limited per IP (default 10 / 60 s) with origin
  validation. The endpoint is intentionally unauthenticated, so a person in
  distress is not forced to create an account first.
- API keys are read from the environment only and are never logged or returned.

---

## 5. Language handling — honest status

English, Amharic, and a mixture are all accepted; the requested language is
passed to the model, which is instructed to answer in the same language.

**Documented limitation.** English handling is well covered by both the rule
engine and the prompt. Amharic and Latin-script Amharish are supported, but the
rule engine's non-English keyword set is small and has only been exercised with
synthetic examples. These paths should be treated as **lower-confidence** and
evaluated with more real material before any claim of full support is made.
When a match is weak or absent, the result is deliberately `other_or_uncertain` /
`uncertain` rather than a guess.

---

## 6. API contract

`POST /api/v1/actionbridge/analyze`

Request: `description` (required), `language` (`am|en|mixed|other`), optional
`context` (`situation`, `immediate_danger`, `threatened_physical_harm`,
`demands_made`, `content_already_shared`).

Response: `category`, `risk_level`, `explanation`, `warning_indicators[]`,
`risk_reasons[]`, `recommended_actions[]` (each with a `priority`, 1 = first),
`immediate_safety_concern`, `human_support_recommended`, `analysis_mode`
(`full` | `rule_only`), `language`, `disclaimer`.

---

## 7. Validation results

| Check | Result |
| ----- | ------ |
| Backend test suite | ✅ **82 passed** (38 Phase 2 + 44 Phase 3) |
| Gemini calls in tests | ✅ Fully mocked — no real key, no paid calls |
| Every category detected | ✅ Covered by `TestRuleEngine` |
| Ambiguous input | ✅ → `other_or_uncertain` / `uncertain` |
| Immediate danger not downgraded | ✅ Covered by `TestConservativeCombination` |
| Rule-only fallback (no key) | ✅ Live check → `analysis_mode=rule_only`, cautious output |
| Gemini timeout / malformed / empty / provider error | ✅ Degrade to rule-only |
| Gemini live call (real key) | ✅ `analysis_mode=full`; category `sextortion_or_coercion`, risk `high` (7 indicators, 6 actions) |
| Contradictory rule/AI results | ✅ Rule category retained, indicators merged |
| Privacy | ✅ Descriptions never logged; no `Incident`/`AuditEvent` rows created |
| Existing auth/incident tests | ✅ Still pass |
| Frontend typecheck | ✅ `npm run typecheck` clean (no `any`) |
| Frontend build | ✅ `npm run build` — 17 routes generated |
| Secrets not committed | ⚠️ See note below |

**Model availability.** The previously assumed default `gemini-2.0-flash` is now
reported as retired by the provider, which recommends `gemini-3.8-flash`. The
default (`GEMINI_MODEL`, config default and `.env.example`) was updated to
`gemini-3.8-flash`, and the live verification above was run with it. Because
provider model names change over time, `GEMINI_MODEL` is configurable and the
README notes how to update it.

**Note on version control.** This project directory is **not** currently a Git
repository, so there is no commit history to audit. Both the root `.gitignore`
and `backend/.gitignore` exclude `.env` (and `.venv/`, caches), and only
`.env.example` with placeholder values is kept — verified by inspection. The
API key exists only in the local, ignored `backend/.env`.

**Environment.** PostgreSQL runs as an isolated Docker container
(`kelela-postgres`, `postgres:16-alpine`, `127.0.0.1:5436`). The Phase 3 tests
prove that analysis never touches the database: `Incident` and `AuditEvent`
counts are unchanged after an analysis.

---

## 8. Scope compliance (explicitly NOT implemented)

Per the strict scope limit, this phase contains **no** evidence uploads, no
evidence encryption vault, no Telegram bot, no public-channel monitoring, no
image or media detection, and no production deployment. Phase 4 was not started.

---

## 9. Known limitations

- The ActionBridge rule engine's Amharic and Latin-script Amharish keyword
  coverage is limited (see §5).
- Analysis is decision support, not a determination: categories and risk levels
  are cautious labels for guidance, not a diagnosis, legal conclusion, or
  calibrated probability.
- Rate limiting is per-process and resets on restart.
- The endpoint intentionally does not authenticate, so abuse is bounded only by
  origin validation, the per-IP rate limit, and the description length cap.
- Provider model names are volatile; an out-of-date `GEMINI_MODEL` degrades
  silently to the clearly-labelled rule-only path (by design).

---

## 10. Next phase (suggested)

1. Incident notes + timeline API.
2. Evidence metadata API (still no file storage) with integrity-hash design.
3. Frontend integration: replace mock auth and incident state with the live API.
4. Structured, tamper-evident audit logging.
5. Deployment hardening (HTTPS, trusted proxy, distributed rate limiting,
   secret management).

---

## 11. Verification quickstart

```bash
# Backend tests (isolated kelela_test DB; Gemini mocked)
cd backend
PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 ./.venv/bin/python -m pytest -q

# Run the API
uvicorn app.main:app --reload --port 8000        # docs at /docs

# Analyse via curl (works with or without GEMINI_API_KEY)
curl -s -X POST http://localhost:8000/api/v1/actionbridge/analyze \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:3000' \
  -d '{"description":"He keeps messaging me from new accounts and wants money.","language":"en"}'

# Frontend
cd ..
npm run typecheck
npm run build
```

See `backend/README.md` §11 for the full ActionBridge documentation.
