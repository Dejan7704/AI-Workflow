# Test plan: S-002 — Save the inventory to Google Drive automatically

## Meta
- Primary story: S-002 — `docs/stories/S-002-drive-persistence.md` (one story per document)
- Wider scope (if any): none. Part of a batch of single-story plans (S-001, S-002, S-003). The sizing report splits S-002 into **S-002a / S-002b / S-002c**; this one plan covers all three, and the **Split mapping** below shows which TCs belong to which part.
- Owner / author: owner (approver) · drafted with `create-testplan`
- Last updated: 2026-12-07
- Related: PRD v3 — FR-016, NFR-001, NFR-006, R-6, AC-R5 · architecture: Data stores, file shape `schemaVersion: 1`, Auto-save, Mock Google mode · build: mock Google mode
- Prerequisites: S-000 (MSW Drive handlers, scenarios), S-001 (token), S-003 (`domain/service.ts`, used by the schema)

## Story scope (copy-in for matching)
- **Story title:** Save the inventory to Google Drive automatically
- **Summary / user value:** Every change is saved automatically to one file in the owner's private Drive, so progress survives reloads and device switches, and the owner can always see whether the latest edit is saved.
- **Features / capabilities under test:**
  - F1 — First run creates the data file with an empty inventory
  - F2 — Existing data is loaded on sign-in and survives a reload
  - F3 — Auto-save within 2 s with a Saving… / Saved indicator, one write at a time
  - F4 — Automatic retry with back-off on transient failures; stop at once on other 4xx
  - F5 — Manual "retry" after retries run out
  - F6 — Token renewal on 401 without losing edits
  - F7 — "Leave page?" guard while changes are unsaved (desktop)
  - F8 — Safe load: corrupt or invalid file, newer schema, duplicate files
  - F9 — No inventory data in browser storage
  - F10 — Unknown and password-like fields are dropped on load and never written back

## Acceptance criteria (copy verbatim from story)
1. Given the owner signs in and the app has not created `service-migration-tracker.json` before, when loading finishes, then that file exists in My Drive root holding `{ "schemaVersion": 1, "updatedAt": "<ISO 8601 time of creation>", "settings": { "finalDayOverride": null }, "services": [] }` (the `architecture.md` file shape), and the app shows an empty inventory.
2. Given the file exists with saved services, when the owner signs in, then those services are loaded and shown.
3. Given data is loaded, when the owner changes anything in the inventory or settings (in tests: through a store action), then a Drive write starts within 2 s, the indicator shows "Saving…", and once the write succeeds it shows "Saved".
4. Given a save fails with a network error, HTTP 429 or 5xx, when the failure happens, then the indicator shows "Save failed — retry", the edit stays visible, and the app retries after 2, 4, 8, 16 and 30 s. After the fifth failed retry it stops and waits for the owner's "retry". Given HTTP 4xx other than 401/429, then it stops at once and shows the error.
5. Given the indicator shows "Save failed — retry", when the owner activates "retry" and the write succeeds, then the indicator shows "Saved" and the Drive file holds the edit.
6. Given the access token has expired (HTTP 401), when a save is attempted, then the app tries to renew the token. If renewal needs the owner, a "Sign in again" prompt is shown. Unsaved edits stay in the UI and are saved once renewal succeeds.
7. Given there are unsaved or failed changes on a desktop browser (Chrome or Safari), when the owner tries to close or reload the tab, then the browser's "leave page?" prompt appears.
8. Given edits were saved, when the owner reloads the page and signs in again, then every one of those edits is present.
9. Given a write is in progress, when the owner makes another change, then a second write runs after the first finishes, and the Drive file ends up holding both changes.
10. Given the Drive file cannot be parsed or fails schema validation, when it is loaded, then the app shows an error, does **not** write to the file, and offers to retry the load.
11. Given the file has a `schemaVersion` higher than the app supports, when it is loaded, then it is shown read-only with a warning, and no save is attempted.
12. Given more than one `service-migration-tracker.json` created by the app exists, when loading, then the most recently modified one is used and a warning is shown.
13. Given the owner is signed in, when browser storage (`localStorage`, `sessionStorage`, IndexedDB, cookies, Cache API) is inspected at any time during the session, then it holds no inventory data.
14. Given the Drive file contains fields the schema does not know, including any field named like a password (`password`, `pw`, `pass`, `lösen*`, case-insensitive, at file or service level), when it is loaded, then those fields are dropped: they are not shown, not kept in memory, and the next save writes the file without them.

## Test-to-feature matrix (required)

| Test id | Feature id | AC # | Test intent (one line) | Test type | Owner / automation |
|---------|------------|------|-------------------------|-----------|--------------------|
| TC-001 | F1 | 1 | No file in mock Drive → app sends one multipart create named `service-migration-tracker.json`, `application/json`, root, body equal to the AC 1 JSON (`updatedAt` checked as a valid ISO 8601 time equal to the mocked clock); UI shows the empty inventory | Integration | Dev · Vitest + MSW |
| TC-002 | F1 | 1 | `schema.createEmpty(now)` returns exactly the AC 1 object, with `updatedAt` equal to `now.toISOString()` | Unit | Dev · Vitest |
| TC-003 | F2 | 2 | Seeded file with 3 services → after sign-in all 3 names are shown | Integration | Dev · Vitest + MSW |
| TC-004 | F2 | 8 | Save edits → unmount the app, keeping the MSW file store → mount and sign in again → every edit is present (simulated reload; mock Drive resets on a real reload) | Integration | Dev · Vitest + MSW |
| TC-005 | F3 | 3 | Fake timers: store action → PATCH starts at ≤ 2000 ms, indicator (`role="status"`) shows "Saving…", then "Saved" after the 200 response | Integration | Dev · Vitest + MSW + fake timers |
| TC-006 | F3 | 3 | Changing settings (`finalDayOverride` via a store action) also triggers a save | Integration | Dev · Vitest + MSW |
| TC-007 | F3 | 9 | Change while a write is in flight → exactly one follow-up write after the first finishes, never two at once; final file holds both changes | Unit (white-box) | Dev · Vitest (`saveQueue` with a controllable fake writer) |
| TC-008 | F4 | 4 | 503 on every attempt → retries at +2, +4, +8, +16, +30 s (5 retries), then no more requests; state is failed | Unit | Dev · Vitest + fake timers |
| TC-009 | F4 | 4 | Parametrised: network error, 429, 500, 503 → retry path; 400, 403, 404 → stop at once with the error shown, no retry | Unit (black-box, equivalence classes) | Dev · Vitest |
| TC-010 | F4 | 4 | During failure the indicator reads "Save failed — retry" and the edited value is still visible in the UI | Integration | Dev · Vitest + RTL + MSW `drive-5xx` |
| TC-011 | F5 | 5 | After retries run out, activating "retry" (keyboard and click) → 200 → "Saved", and the mock Drive file holds the edit | Integration | Dev · Vitest + RTL + MSW |
| TC-012 | F6 | 6 | PATCH returns 401 → `requestAccessToken({ prompt: '' })` called → silent renewal → write retried and succeeds; edits visible throughout | Integration | Dev · Vitest + MSW `drive-401` + fake token client |
| TC-013 | F6 | 6 | Renewal needs the owner → "Sign in again" prompt shown, edits still visible, no data lost; after completing the prompt the save succeeds | Integration | Dev · Vitest + RTL |
| TC-014 | F7 | 7 | Unsaved (dirty) and failed states → reload triggers a `beforeunload` dialog; clean "Saved" state → no dialog | E2E | Dev · Playwright (Chromium + WebKit) |
| TC-015 | F8 | 10 | `schema.parse`: invalid JSON, wrong types, missing `services` → error result (never "empty inventory") | Unit | Dev · Vitest |
| TC-016 | F8 | 10 | Corrupt file served → error shown with "Retry load"; store actions cause **zero** PATCH requests; after the file is fixed, "Retry load" loads it | Integration | Dev · Vitest + MSW |
| TC-017 | F8 | 11 | `schemaVersion: 2` file → read-only warning shown, edit actions blocked, zero PATCH requests | Integration | Dev · Vitest + MSW |
| TC-018 | F8 | 12 | Two app-created files → the one with the latest `modifiedTime` is read and a warning is shown | Integration | Dev · Vitest + MSW |
| TC-019 | F9 | 13 | After load, edit and save in the built app → `localStorage`, `sessionStorage`, IndexedDB, cookies and Cache API hold no fixture service name or username | E2E + Security | Dev · Playwright (Chromium + WebKit) |
| TC-020 | F9 | 13 | Static check: `src/` (except `google/mock/` and tests) does not reference `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` or `caches` | Security (static) | CI · lint rule or grep script |
| TC-021 | F1, F8 | 1, 10 | Schema contract: every file the app writes passes the same validator used on load (round-trip), and the `architecture.md` example file validates | Contract (shared JSON schema) | Dev · Vitest |
| TC-022 | F1, F3 | 1, 3 | MSW Drive handler fidelity: the find query, multipart create, `alt=media` read and `uploadType=media` PATCH match Drive v3 request shapes (method, path, query, headers) | Contract (consumer-side) | Dev · Vitest; checklist review against Drive v3 docs |
| TC-023 | F3, F4 | 3, 4 | axe: no serious or critical violations with the indicator in Saved, Saving… and failed states; the status change is announced (`role="status"`) | Accessibility | Dev · `vitest-axe` |
| TC-024 | F1, F2 | 1, 2 | Owner opens the mock app fresh (empty inventory) and with `?seed=` (services shown) | UAT | Owner · manual |
| TC-026 | F10 | 14 | `schema.parse` drops unknown fields and `password`, `PW`, `pass`, `lösenord` keys at file and service level; the result has none of them | Unit + Security | Dev · Vitest |
| TC-027 | F10 | 14 | File seeded with a service carrying `"password": "hunter2"` and an unknown field → "hunter2" is not in the DOM; after the next save the PATCH body contains neither key nor value | Integration + Security | Dev · Vitest + MSW |
| TC-025 | F2 | 2 | Smoke: preview build with `?seed=` shows the seeded services after sign-in | Smoke | CI · Playwright |

Coverage: every AC 1–14 has at least one TC.

### Split mapping (from `S-002-drive-persistence-sizing.md`)
| Part | ACs | TCs |
|------|-----|-----|
| S-002a — load / create | 1, 2, 10, 11, 12, 13, 14 | TC-001, TC-002, TC-003, TC-015–TC-022, TC-024, TC-025, TC-026, TC-027 |
| S-002b — auto-save + indicator | 3, 7, 8, 9 (+ 13 regression) | TC-004–TC-007, TC-014, TC-019 (re-run), TC-023 |
| S-002c — failure handling | 4, 5, 6 | TC-008–TC-013, TC-023 (failed state) |

## Objectives and out of scope
- **Objectives:** no silent data loss (NFR-006). The app never writes over a file it couldn't read. Saves happen in order and are retried by the agreed policy. Nothing goes to browser storage (NFR-001).
- **Out of scope:** conflicts with another device (S-013), offline sync (PRD Won't), real Drive (S-014 AC 5–7), the edit UI (S-004; tests change data through store actions).

## References
- `docs/prd.md` — FR-016 (v3 retry policy), NFR-001, NFR-006, R-6, AC-R5
- `docs/stories/S-002-drive-persistence.md` and `S-002-drive-persistence-sizing.md`
- `docs/testing-guide.md` — fake timers only when needed (here: debounce and back-off), MSW for HTTP, `findBy*` not sleeps
- `docs/architecture.md` — Data stores (endpoints, file shape), Auto-save (1 s debounce, back-off), Mock Google mode

## Test types in scope

### Unit
- Objective: check the save-queue timing and the schema parsing as pure logic.
- Scope: `state/saveQueue.ts`, `domain/schema.ts`.
- Exit: listed TCs pass; back-off timings asserted exactly in ms.
- **Tests in this section:** TC-002, TC-007, TC-008, TC-009, TC-015, TC-026

### Integration
- Objective: provider + Drive client + MSW Drive working together.
- Entry: S-000 handlers support find/create/read/write/version and `drive-5xx` / `drive-401`; add `corrupt-file`, `newer-schema` and `duplicate-files` fixtures in this story.
- Exit: listed TCs pass, with `onUnhandledRequest: 'error'`. TC-016 and TC-017 assert the PATCH count is 0.
- **Tests in this section:** TC-001, TC-003, TC-004, TC-005, TC-006, TC-010, TC-011, TC-012, TC-013, TC-016, TC-017, TC-018, TC-027

### System / E2E
- Scope: `vite preview` of the mock build, Chromium and WebKit.
- **Tests in this section:** TC-014, TC-019

### Contract testing
- Artifacts: the `schemaVersion: 1` file shape in `architecture.md`, implemented by `domain/schema.ts` (provider and consumer are the same app on different devices or versions); the Drive v3 request shapes used by `google/drive.ts`.
- Provider verification: the schema round-trip runs in CI (TC-021). Google can't be provider-verified; the MSW handler shapes are reviewed (TC-022) and then checked against real Drive in S-014.
- CI gate: TC-021 and TC-022 fail the build on any break. Any change to the file shape needs a `schemaVersion` bump (architecture rule).
- **Tests in this section:** TC-021, TC-022

### Security
- **Tests in this section:** TC-019, TC-020, TC-026, TC-027

### Resilience / failover
- Objective: retries, single in-flight write, safe load.
- **Tests in this section:** TC-007, TC-008, TC-009, TC-012, TC-013, TC-016, TC-017

### Accessibility
- **Tests in this section:** TC-023

### Smoke
- **Tests in this section:** TC-025

### Regression
- **Always run:** all Vitest TCs (TC-001–TC-013, TC-015–TC-018, TC-020–TC-023, TC-026, TC-027) and the smoke test TC-025.
- **Risk-based** (when `google/drive.ts`, `saveQueue.ts`, `schema.ts` or the build config change): TC-014, TC-019.
- S-013 (overwrite protection) must re-run TC-005, TC-007 and TC-008, because it changes the same write path.

### Compatibility
- Chromium + WebKit for TC-014 and TC-019. iOS Safari has no reliable `beforeunload` (story Notes), so TC-014 is desktop only.
- **Tests in this section:** TC-014, TC-019

### UAT
- Scenarios: fresh mock app → empty list; `?seed=` → services listed. Saving can't be shown to the owner until S-004 adds edit UI, so UAT of AC 3–9 is deferred (see Open questions).
- Participant: the owner. Sign-off in `docs/stories/S-002-drive-persistence-test.md`.
- **Tests in this section:** TC-024

### Not in scope (N/A)
- **Performance:** N/A. No NFR-005 target on save; the 2 s save start is covered by TC-005.
- **Data / migration:** N/A. This is the first schema version; there's nothing to migrate.
- **Exploratory:** optional, with `?mockScenario=` once S-004 exists.

## Schedule and dependencies
1. S-000, S-001, S-003 (service type) → 2. S-002a with its TCs → 3. S-002b → 4. S-002c (can go in parallel with S-004–S-007) → 5. UAT TC-024 after S-002a; save UAT after S-004.

## Risks and mitigations
- **AC 8 can't be tested E2E in mock mode:** the mock Drive lives in page memory and resets on reload. TC-004 simulates the reload by remounting with a persistent MSW store, and S-014 AC 5 checks it against real Drive.
- Fake timers combined with MSW async responses can be flaky → advance timers and `await` the MSW response promise in each step; don't use real sleeps.
- `beforeunload` dialogs differ between Chromium and WebKit in Playwright → assert `dialog.type() === 'beforeunload'` only, not the text.

## Open questions
- Resolved 2026-12-07: the password-like field gap is now AC 14 (TC-026, TC-027), and AC 1 includes `updatedAt` to match `architecture.md`.
- UAT for AC 3–9 is deferred until S-004 provides edit UI.

## Deliverables
- Automated tests named with TC ids, reported per part (S-002a/b/c) in `docs/stories/S-002-drive-persistence-test.md`.
- UAT sign-off row for TC-024.
