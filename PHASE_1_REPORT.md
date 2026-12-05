# Kelela (ከለላ) — Phase 1 Report

**Phase:** 1 — Product Foundation & Complete Frontend Experience
**Status:** Complete — production build passes, all routes generated
**Scope:** Frontend foundation only. No backend, no real authentication, no data persistence beyond optional browser preferences.

---

## 1. How to run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build + type/lint check
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit only
```

Stack: Next.js 15 (App Router) · React 19 · TypeScript (strict, no `any`) · Tailwind CSS v4 · Lucide React · `clsx` + `tailwind-merge`. Fonts: Inter + Noto Sans Ethiopic (Amharic via `--font-ethiopic`).

---

## 2. Routes

| Route | Purpose | State |
| --- | --- | --- |
| `/` | Landing page (hero, problem, pillars, journey, privacy, footer) | Implemented |
| `/dashboard` | Welcome, "What would you like help with today?", recent records, quick links, privacy principles | Implemented |
| `/actionbridge` | 5-step interactive flow: situation → description → safety questions → assessment → response pathway | Implemented (frontend state) |
| `/incidents` | Listing with search, category filter, status filter, empty state | Implemented |
| `/incidents/[id]` | Detail workspace: overview, category, description, timeline, evidence, action plan, notes, status | Implemented |
| `/evidence` | Empty state, upload area with guidance, list, details panel, integrity + export placeholders | Implemented (preview only) |
| `/safety-center` | Interactive checklist across 6 categories with progress | Implemented |
| `/support` | Support directory with search + category filters and sample cards | Implemented |
| `/settings` | Language, interface preferences, privacy info, demo controls, implemented-vs-planned table | Implemented |
| `/quick-exit` | Deliberately neutral page (outside the app shell) | Implemented |

---

## 3. Reusable components

- **UI kit** (`src/components/ui/`): `Button` + `buttonClasses`, `Card`, `Badge`, `StatusBadge`/`PriorityBadge`, `Alert`/`SampleTag`, `EmptyState`, `Progress`, `Icon` (string→component registry), `StepIndicator`, `Container`, `PageHeader`/`SectionHeading`, `Checkbox`, `Dialog`/`ConfirmDialog` (native `<dialog>`), `Switch`, `Input`/`Textarea`/`Select`/`Label`/`Field`.
- **Brand:** `KelelaMark` (shield SVG), `KelelaLogo` (light/dark, Amharic).
- **Layout / shell:** `AppShell`, `AppSidebar`, `AppTopbar`, `MobileNav`, `DemoUserMenu`, `QuickExit`.
- **Feature components:** `incidents/*`, `actionbridge/step-*` + `action-bridge-flow`, `evidence/*`, `safety-center/safety-checklist`, `support/support-directory`, `settings/settings-panel`, `landing/*`.

## 4. Data & core libs (clearly separated from components)

- `src/data/`: `incidents.ts`, `evidence.ts`, `support-services.ts`, `safety-checklist.ts`, `actionbridge.ts`, `demo-user.ts` — all fictional sample records.
- `src/lib/`: `constants.ts` (nav, labels, privacy principles, disclaimers), `utils.ts` (`cn`), `format.ts`, `evidence.ts` (file validation), `demo-state.ts` (`kelela:demo:` prefix, `listDemoKeys`, `clearDemoState`).
- `src/types/index.ts`: all domain interfaces.
- Icons are stored as **string names** in data and resolved through `iconRegistry`, so mock data stays serializable and easy to swap for API responses later.

---

## 5. Working features (real, frontend-only)

- Navigation across every route; sidebar active states; mobile nav; demo-user menu.
- ActionBridge full 5-step flow with back/forward, validation, and a restartable draft in component state.
- Incidents search + category + status filters; empty state when no matches.
- Incident detail assembled from data with timeline, action plan, notes, and evidence panels.
- Evidence upload area performs real client-side file validation (type + size), lists chosen files for the session, and shows a details panel.
- Safety checklist: 6 categories, per-item toggles, live progress, reset.
- Support directory: live search + category filtering.
- Settings: language preference, reduce-motion and larger-text toggles applied to `document.documentElement`, persisted under `kelela:demo:settings`; deliberate clear-demo-data with confirmation dialog.
- Quick Exit: navigates to `/quick-exit` and clears local demo values.
- Focus-visible styles, semantic landmarks, reduced-motion and large-text utility classes.

## 6. Intentionally mocked / placeholder (no false claims)

- ActionBridge **assessment output is fixed demonstration content**, not real analysis — clearly labelled.
- Evidence Vault is a **preview interface only**: not encrypted, not uploaded, not immutably stored, integrity shown as "not-verified", export is a stub dialog. Intimate/sexual/minor imagery is disallowed with clear warnings.
- Support directory entries are **placeholders** — no real names, numbers, or addresses.
- No authentication, no accounts, no backend, no persistence beyond optional browser preferences.
- No claim that Quick Exit erases history, screenshots, or network records.
- All sample data is labelled fiction; "not an emergency service" disclaimer in the footer and shell.

## 7. Known issues / notes

- A harmless build warning appears because Next.js detects another lockfile outside the project (`/home/fenet/bun.lock`). It does not affect the build.
- Language preference is stored but does **not** translate content yet (translation is a later phase).
- Settings preferences are per-browser only and not linked to any account.

## 8. Suggested Phase 2 integration steps

1. Stand up the FastAPI backend with Argon2 password hashing, JWT sessions, and RBAC roles.
2. Replace `src/data/*` imports with typed API calls; keep the existing `iconRegistry` and interfaces unchanged.
3. Implement real accounts and a secure session, then replace the "Demo workspace" shell with authenticated user context.
4. Build the ActionBridge analysis service and persist drafts server-side.
5. Add user-controlled evidence storage with encryption at rest, integrity verification, and export — then update the current "not a storage service" disclaimers to match real guarantees.
6. Add guidance-content translation (Amharic/English/mixed) and wire the language preference to it.
7. Verify and populate real support contacts, with an admin-managed directory.
