# Test plan: S-001 — Sign in with private Google account

## Meta
- Primary story: S-001 — `docs/stories/S-001-google-sign-in.md` (one story per document)
- Wider scope (if any): none. Part of a batch of single-story plans (S-001, S-002, S-003) requested by the owner.
- Owner / author: owner (approver) · drafted with `create-testplan`
- Last updated: 2026-12-07
- Related: PRD v3 — FR-015, NFR-001, NFR-002, NFR-003, R-6, R-7, AC-R6 · architecture: External integrations, Environment contract, Mock Google mode, Security / auth · build: mock Google mode (`vite build --mode mock`) and real build (`vite build`) for the no-mock check
- Prerequisite: S-000 (scaffold, test harness, fake token client, MSW handlers) must be done before any TC can run.

## Story scope (copy-in for matching)
- **Story title:** Sign in with private Google account
- **Summary / user value:** The owner signs in with their private Google account so the inventory can live in their own Drive. They always see which account is signed in, and signing out leaves nothing behind in the browser.
- **Features / capabilities under test:**
  - F1 — Signed-out start: only a sign-in button; no app UI and no token request until it is clicked
  - F2 — Least-privilege scopes: only `drive.file`, `openid`, `email`, `profile`
  - F3 — Signed-in account shown in the header ("Signed in as …")
  - F4 — Access token held in memory only, never in browser storage
  - F5 — Sign-out revokes the token and clears all data from the DOM and storage
  - F6 — Sign-in failures (consent cancelled or error, userinfo failure) show an error and leave the app signed out
  - F7 — Production CSP matches the architecture; no other third-party scripts
  - F8 — Mock mode is clearly marked and never ships in the real build

## Acceptance criteria (copy verbatim from story)
1. Given the owner is signed out, when the app opens, then a "Sign in with Google" button is shown, no inventory, summary or settings UI is rendered, and no token request is made until the owner clicks the button.
2. Given the owner starts sign-in, when the Google token request is made, then the only scopes requested are `https://www.googleapis.com/auth/drive.file`, `openid`, `email` and `profile`.
3. Given sign-in succeeds, when the app shows the main view, then the signed-in account's email address is visible in the header on every screen, labelled "Signed in as …".
4. Given the owner is signed in, when `localStorage`, `sessionStorage`, IndexedDB and cookies for the app origin are inspected, then none of them holds the OAuth access token.
5. Given the owner is signed in and the store holds services (fixture data in tests), when the owner clicks "Sign out", then `google.accounts.oauth2.revoke` is called with the token, the in-memory token is cleared, the sign-in button is shown again, no service name or username remains in the DOM, and nothing is in browser storage.
6. Given the owner cancels the Google consent dialog or it returns an error, when control returns to the app, then a readable error message is shown and the app stays signed out.
7. Given the production build is served (`vite preview`), when its response headers or `<meta http-equiv>` are inspected, then the Content-Security-Policy matches the policy in `architecture.md` (Security / auth), and no other third-party script loads.
8. Given the token is granted but the userinfo request fails, when sign-in completes, then an error is shown and the app stays signed out.
9. Given the app runs in mock Google mode (`VITE_GOOGLE_MODE=mock`), when the owner is signed in, then the header shows "Mock mode — not saved to Google" next to "Signed in as …"; and given the real build (`vite build`), when `dist/` is inspected, then it contains no mock code (`mockServiceWorker`, `fakeTokenClient`).

## Test-to-feature matrix (required)

| Test id | Feature id | AC # | Test intent (one line) | Test type | Owner / automation |
|---------|------------|------|-------------------------|-----------|--------------------|
| TC-001 | F1 | 1 | Signed-out render shows "Sign in with Google" and no inventory, summary or settings region | Unit / component (black-box) | Dev · Vitest + RTL |
| TC-002 | F1 | 1 | Opening the app makes no `requestAccessToken` call and no request to `googleapis.com` before the click | Integration | Dev · Vitest + MSW request log + spy on fake token client |
| TC-003 | F2 | 2 | Token client is initialised with exactly the four scopes (order-independent set comparison, no extras) | Unit + Security | Dev · Vitest |
| TC-004 | F3 | 3 | After sign-in, the header shows "Signed in as owner@example.test", and it stays visible on every top-level view that exists | Integration (black-box) | Dev · Vitest + RTL + MSW |
| TC-005 | F4 | 4 | After sign-in, `localStorage`, `sessionStorage`, IndexedDB and cookies hold no token string | E2E + Security | Dev · Playwright (Chromium + WebKit) |
| TC-006 | F5 | 5 | Sign-out calls `revoke` with the current token, clears the token, and shows the sign-in button | Integration | Dev · Vitest + spy on fake token client |
| TC-007 | F5 | 5 | With `?seed=` fixture data, after sign-out no fixture service name or username is in the DOM and browser storage is empty | E2E + Security | Dev · Playwright (Chromium + WebKit) |
| TC-008 | F6 | 6 | `mockScenario=consent-denied` (cancel and error variants) shows a readable error (`role="alert"`) and the app stays signed out | Integration (negative) | Dev · Vitest + fake token client |
| TC-009 | F6 | 8 | `mockScenario=userinfo-fails`: token granted but userinfo 500/401, so an error is shown, the app stays signed out and the token is not kept | Integration (negative) | Dev · Vitest + MSW `server.use` |
| TC-010 | F7 | 7 | On `vite preview`, the CSP `<meta>`/header equals the architecture policy (directives compared after normalising whitespace and order) | E2E + Security | Dev · Playwright |
| TC-011 | F7 | 7 | During load → sign-in → sign-out, every script request is same-origin (or `accounts.google.com/gsi/client` in real mode) and no `securitypolicyviolation` event fires | E2E + Security | Dev · Playwright |
| TC-012 | F8 | 9 | In mock mode the header shows "Mock mode — not saved to Google" next to "Signed in as …" | Unit / component | Dev · Vitest + RTL |
| TC-013 | F8 | 9 | The real build `dist/` contains neither `mockServiceWorker` nor `fakeTokenClient` (`npm run check:no-mock`) | Security (build check) | CI |
| TC-014 | F1, F3 | 1, 3 | axe reports no serious or critical violations on the signed-out screen and the signed-in header; the sign-in and sign-out buttons work with the keyboard | Accessibility | Dev · `vitest-axe` + `@axe-core/playwright` |
| TC-015 | F1 | 1 | Smoke: the mock preview build loads and shows the sign-in button | Smoke | CI · Playwright |
| TC-016 | F3, F5, F8 | 3, 5, 9 | Owner signs in and out in mock mode on laptop Chrome and Safari, and confirms the account label and the mock badge are clear and nothing is left after sign-out | UAT | Owner · manual |

Coverage: every AC 1–9 has at least one TC.

## Objectives and out of scope
- **Objectives:** prove that sign-in asks for least privilege, shows the account clearly (R-7), keeps the token out of storage (NFR-001), clears everything on sign-out, fails safe, and that the CSP and the mock isolation hold in the built artefact.
- **Out of scope:** real Google sign-in and revoke (S-014), Drive file load/create (S-002), token renewal during save (S-002c), work-domain warning (OQ-7, not built).

## References
- `docs/prd.md` — FR-015, NFR-001–003, R-6, R-7, AC-R6
- `docs/stories/S-001-google-sign-in.md` — source of features and ACs
- `docs/testing-guide.md` — Vitest + RTL conventions, Playwright on `vite preview`, MSW, axe tooling, no class-string assertions
- `docs/architecture.md` — scopes, CSP text, Mock Google mode, env contract

## Test types in scope

### Unit / component
- Objective: check rendering and config in isolation.
- Scope: `features/auth`, header, `google/config.ts`.
- Entry: S-000 done, `npm test` green on the placeholder.
- Exit: all listed TCs pass in `npm test`; each test name cites its TC id.
- Environments / data: jsdom, fake token client.
- **Tests in this section:** TC-001, TC-003, TC-012

### Integration
- Objective: check `google/auth.ts` + fake token client + MSW userinfo working together.
- Scope: sign-in, sign-out and failure flows inside Vitest.
- Entry: MSW handlers and scenarios from S-000 available.
- Exit: all listed TCs pass; MSW has `onUnhandledRequest: 'error'` set so a stray request fails the test.
- **Tests in this section:** TC-002, TC-004, TC-006, TC-008, TC-009

### System / E2E
- Objective: check the built app in a real browser engine.
- Scope: `vite build --mode mock` + `vite preview`, Chromium and WebKit.
- Entry: `npm run e2e` runs the S-000 smoke spec.
- Exit: listed TCs pass in both browsers.
- **Tests in this section:** TC-005, TC-007, TC-010, TC-011

### Security
- Objective: least privilege (NFR-002), no token at rest (NFR-001), CSP and no third-party scripts (NFR-003), no mock code in the real build.
- Exit: listed TCs pass; any failure blocks the story.
- **Tests in this section:** TC-003, TC-005, TC-007, TC-010, TC-011, TC-013

### Accessibility
- Objective: AC-R6 for the sign-in screen and header.
- Exit: zero serious or critical axe violations; keyboard activation works.
- **Tests in this section:** TC-014

### Smoke
- Objective: quick check after every build.
- **Tests in this section:** TC-015

### Regression
- **Always run** (every PR): TC-001–TC-004, TC-006, TC-008, TC-009, TC-012 (Vitest, fast), plus TC-013 and TC-015.
- **Risk-based** (when `src/google/`, `index.html`, `vite.config.ts` or the header change): TC-005, TC-007, TC-010, TC-011, TC-014.

### Compatibility
- Chromium and WebKit (stand-in for Safari, NFR-009) for the E2E set. iPhone Safari on a real device is covered in S-014.
- **Tests in this section:** TC-005, TC-007, TC-010, TC-011

### UAT
- Scenario: open the app, sign in, read the header, sign out, reload.
- Participant: the owner. Sign-off: tick the row below in `docs/stories/S-001-google-sign-in-test.md`.
- **Tests in this section:** TC-016

### Not in scope (N/A)
- **Contract testing:** N/A. GIS and userinfo are Google-owned and can't be provider-verified. The fake token client copies the GIS surface, and S-014 checks it against real Google.
- **Performance:** N/A. No NFR-005 target for sign-in.
- **Data / migration:** N/A. No data written in this story.
- **API testing:** covered by the integration TCs (userinfo); no API of our own.
- **White-box:** N/A beyond normal unit coverage.
- **Exploratory:** optional 15 min session on error messages (F6) during UAT; no extra TC.

## Schedule and dependencies
1. S-000 done → 2. `implement-story S-001` → 3. `test-story S-001` (automated TCs) → 4. owner runs TC-016.

## Risks and mitigations
- The fake token client drifts from real GIS behaviour → keep its surface typed against `google.accounts.oauth2`; S-014 AC 4 re-checks it.
- CSP comparison is brittle on whitespace or order → TC-010 normalises before comparing.
- WebKit storage APIs differ (IndexedDB listing) → the TC-005 and TC-007 helper enumerates databases with a fallback, and fails if it can't enumerate them.

## Open questions
- AC 3 says "on every screen". Today there is one screen; TC-004 must be extended when settings (S-011) and the detail view (S-004) land. Owner: whoever implements those stories.
- None of AC 1–9 lacks a TC.

## Deliverables
- Automated tests named with TC ids (TC-001–TC-015), listed in `docs/stories/S-001-google-sign-in-test.md`.
- UAT sign-off row for TC-016 in the same report.
