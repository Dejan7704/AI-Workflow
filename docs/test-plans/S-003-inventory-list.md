# Test plan: S-003 — View the inventory list

## Meta
- Primary story: S-003 — `docs/stories/S-003-inventory-list.md` (one story per document)
- Wider scope (if any): none. Part of a batch of single-story plans (S-001, S-002, S-003).
- Owner / author: owner (approver) · drafted with `create-testplan`
- Last updated: 2026-12-07
- Related: PRD v3 — FR-001, FR-002, NFR-005, NFR-007, NFR-008, AC-R6 · architecture: file shape (`schemaVersion: 1`), Performance, Accessibility · build: mock Google mode
- Prerequisite: S-000. Can be built against fixture data before S-002; TC-006 measures "data loaded" once S-002a exists (see Risks).

## Story scope (copy-in for matching)
- **Story title:** View the inventory list
- **Summary / user value:** The owner sees every service to move in one list, with the key facts on each row, on laptop or phone.
- **Features / capabilities under test:**
  - F1 — Row content: name, category, username, *Tied to*, Critical, status; a missing username shown cleanly
  - F2 — Empty state "No services yet"
  - F3 — Critical and status shown with text or an accessible label, never colour alone
  - F4 — 300 services render in under 1 s
  - F5 — Readable at 360 px without horizontal page scroll
  - F6 — Keyboard reachable rows with a visible focus indicator
  - F7 — Service model: FR-002 fields + `id`, `createdAt`, `updatedAt`, documented defaults, no password field

## Acceptance criteria (copy verbatim from story)
1. Given the inventory holds services, when the list is shown, then each row shows name, category, username, *Tied to*, Critical flag and status.
2. Given the inventory is empty, when the list is shown, then an empty-state message "No services yet" is shown. (The "Add service" action is added in S-004.)
3. Given a service with no username, when its row is shown, then the username cell is blank or shows "—", not "undefined" or "null".
4. Given the Critical flag and status, when they are displayed, then each is shown with text or an accessible label, not by colour alone.
5. Given 300 services are loaded, when the list first renders, then it finishes in under 1 s (measured in Playwright on the `vite preview` build, from data loaded to last row painted).
6. Given a 360 px wide viewport, when the list is shown, then every field on a row can be read without horizontal scrolling of the page (`document.documentElement.scrollWidth <= 360`).
7. Given keyboard-only use, when the owner tabs through the list, then every row is reachable in order and has a visible focus indicator. (Opening a row is added in S-004.)
8. Given the stored service model, when it is inspected in code and in the Drive JSON, then it has the FR-002 fields plus `id`, `createdAt` and `updatedAt` (`architecture.md`), with defaults `category: Other`, `tiedTo: Unknown`, `critical: false`, `status: Not started`, all four checklist items `Unknown`, `passwordInGpm: false`, `passwordRemovedFromContacts: false`, and no password field.

## Test-to-feature matrix (required)

| Test id | Feature id | AC # | Test intent (one line) | Test type | Owner / automation |
|---------|------------|------|-------------------------|-----------|--------------------|
| TC-001 | F1 | 1 | Fixture of 3 varied services → each row exposes name, category, username, *Tied to*, Critical and status (found by role/text) | Unit / component (black-box) | Dev · Vitest + RTL |
| TC-002 | F1 | 3 | Username `undefined`, `null` and `""` → cell blank or "—"; the strings "undefined" and "null" appear nowhere in the list | Unit / component (boundary) | Dev · Vitest + RTL |
| TC-003 | F2 | 2 | Empty inventory → "No services yet" shown and no rows | Unit / component | Dev · Vitest + RTL |
| TC-004 | F3 | 4 | Critical service row has the text or accessible name "Critical"; non-critical row has no Critical label; status is shown as its text value for all 4 statuses | Unit / component + Accessibility | Dev · Vitest + RTL |
| TC-005 | F3 | 4 | axe on the list (filled and empty) reports no serious or critical violations | Accessibility | Dev · `vitest-axe` + `@axe-core/playwright` |
| TC-006 | F4 | 5 | `?seed=300-services` on `vite preview`: time from the "data loaded" performance mark to the last row in the DOM is < 1000 ms (median of 3 runs) | Performance | Dev · Playwright (Chromium + WebKit) |
| TC-007 | F5 | 6 | 360 × 800 viewport with long names and usernames → `document.documentElement.scrollWidth <= 360`, and all six fields of the first row are inside the viewport | E2E (responsive) | Dev · Playwright (Chromium + WebKit) |
| TC-008 | F6 | 7 | Tab from the top → focus reaches rows 1..n in DOM order; each focused row has a visible focus style (`:focus-visible` outline not `none`) | Accessibility + E2E | Dev · Playwright |
| TC-009 | F7 | 8 | `createService({ name })` returns the documented defaults, a unique `id`, and ISO `createdAt`/`updatedAt` | Unit | Dev · Vitest |
| TC-010 | F7 | 8 | The service object's key set equals the FR-002 field list + `id`/`createdAt`/`updatedAt`; no `password`-like key (runtime check + `expectTypeOf`) | Unit + Security | Dev · Vitest |
| TC-011 | F7 | 8 | Contract: a serialised service matches the service entry in the `architecture.md` file shape (field names, enum values, checklist keys) | Contract (shared JSON schema) | Dev · Vitest |
| TC-012 | F1, F2, F5 | 1, 2, 6 | Owner views `?seed=` and empty lists on laptop, and at 360 px in browser dev tools; confirms rows are readable | UAT | Owner · manual |
| TC-013 | F1 | 1 | Smoke: preview build with `?seed=` renders at least one row | Smoke | CI · Playwright |

Coverage: every AC 1–8 has at least one TC.

## Objectives and out of scope
- **Objectives:** the list shows the right facts, is accessible (NFR-007, AC-R6), is fast at 300 rows (NFR-005), works at 360 px (NFR-008), and the shared service model is right, because every later story depends on it.
- **Out of scope:** add/edit/delete and opening a row (S-004), sort/filter/search (S-009), import (blocked), loading from Drive (S-002).

## References
- `docs/prd.md` — FR-001, FR-002, NFR-005, NFR-007, NFR-008, AC-R6
- `docs/stories/S-003-inventory-list.md` and `S-003-inventory-list-sizing.md`
- `docs/testing-guide.md` — query by role or label, no Tailwind class assertions (focus style is checked through computed style, not classes)
- `docs/architecture.md` — file shape, Performance (plain DOM up to 300 rows, TD-4), Accessibility

## Test types in scope

### Unit / component
- Scope: `domain/service.ts`, `features/inventory` list component.
- Exit: listed TCs pass in `npm test`.
- **Tests in this section:** TC-001, TC-002, TC-003, TC-004, TC-009, TC-010

### Contract testing
- Artifact: the service entry of the `schemaVersion: 1` shape in `architecture.md`; `domain/service.ts` is the single source of the defaults that S-002 schema validation and later stories use.
- Verification: TC-011 in CI; a break fails the build and needs a `schemaVersion` bump.
- **Tests in this section:** TC-011

### Performance
- Objective: NFR-005 list render < 1 s at 300 services.
- Entry: a `300-services` seed fixture exists; the app sets `performance.mark('data-loaded')` when data reaches the store.
- Exit: median < 1000 ms in both browsers on the CI runner. If it fails, consider virtualisation (TD-4) only after an architecture update.
- **Tests in this section:** TC-006

### System / E2E (responsive)
- **Tests in this section:** TC-007, TC-008

### Accessibility
- **Tests in this section:** TC-004, TC-005, TC-008

### Security
- **Tests in this section:** TC-010

### Smoke
- **Tests in this section:** TC-013

### Regression
- **Always run:** TC-001–TC-005, TC-009–TC-011, TC-013.
- **Risk-based** (list markup, layout or data-loading changes; S-004, S-005, S-008, S-009 add columns or controls): TC-006, TC-007, TC-008.

### Compatibility
- Chromium + WebKit for TC-006–TC-008. A real iPhone is covered in S-014.
- **Tests in this section:** TC-006, TC-007, TC-008

### UAT
- Participant: the owner. Sign-off in `docs/stories/S-003-inventory-list-test.md`.
- **Tests in this section:** TC-012

### Not in scope (N/A)
- **API testing / integration with Drive:** N/A. Display only; loading is S-002.
- **Resilience:** N/A. No I/O.
- **Data / migration:** N/A. First schema version.

## Schedule and dependencies
1. S-000 → 2. S-003 (fixtures; can run in parallel with S-001) → 3. TC-006 and TC-013 final run once S-002a loads seeded data through mock Drive.

## Risks and mitigations
- **"Data loaded" isn't defined until S-002a exists.** Before then, TC-006 marks the moment fixture data is put into the store; re-run it after S-002a.
- CI runners are slower than a laptop → use the median of 3 runs. If CI is flaky, record the laptop figure as well and raise it as an open question rather than loosening the 1 s target.
- Making rows focusable (AC 7) before S-004 adds "open" could give them an unclear role → give each row an accessible name now so TC-005 passes.

## Open questions
- None of AC 1–8 lacks a TC.
- Which element is focusable in AC 7: the row or a link inside it? Decide in `implement-story` together with S-004 AC 8 (row activation).

## Deliverables
- Automated tests named with TC ids, listed in `docs/stories/S-003-inventory-list-test.md`.
- UAT sign-off row for TC-012.
