# S-001 — Sign in with private Google account

## Type
Feature

## Status
Ready for test

## Summary
As the owner, I sign in with my private Google account so the app can keep my inventory in my own Drive. I can always see which account I'm signed in with, so I don't put the data in my work account by mistake. Signing out leaves nothing behind in the browser.

## PRD traceability
- Related: FR-015, NFR-001, NFR-002, NFR-003, R-6, R-7
- Wishes: W-007

## Acceptance criteria
1. Given the owner is signed out, when the app opens, then a "Sign in with Google" button is shown, no inventory, summary or settings UI is rendered, and no token request is made until the owner clicks the button.
2. Given the owner starts sign-in, when the Google token request is made, then the only scopes requested are `https://www.googleapis.com/auth/drive.file`, `openid`, `email` and `profile`.
3. Given sign-in succeeds, when the app shows the main view, then the signed-in account's email address is visible in the header on every screen, labelled "Signed in as …".
4. Given the owner is signed in, when `localStorage`, `sessionStorage`, IndexedDB and cookies for the app origin are inspected, then none of them holds the OAuth access token.
5. Given the owner is signed in and the store holds services (fixture data in tests), when the owner clicks "Sign out", then `google.accounts.oauth2.revoke` is called with the token, the in-memory token is cleared, the sign-in button is shown again, no service name or username remains in the DOM, and nothing is in browser storage.
6. Given the owner cancels the Google consent dialog or it returns an error, when control returns to the app, then a readable error message is shown and the app stays signed out.
7. Given the production build is served (`vite preview`), when its response headers or `<meta http-equiv>` are inspected, then the Content-Security-Policy matches the policy in `architecture.md` (Security / auth), and no other third-party script loads.
8. Given the token is granted but the userinfo request fails, when sign-in completes, then an error is shown and the app stays signed out.
9. Given the app runs in mock Google mode (`VITE_GOOGLE_MODE=mock`), when the owner is signed in, then the header shows "Mock mode — not saved to Google" next to "Signed in as …"; and given the real build (`vite build`), when `dist/` is inspected, then it contains no mock code (`mockServiceWorker`, `fakeTokenClient`).

## Out of scope
- Loading or creating the Drive data file (S-002).
- Warning when the account's domain is the employer's (OQ-7, not built).
- Re-auth on token expiry during a save (S-002).
- Signing in against real Google (S-014). This story is built and accepted in mock Google mode.

## Notes
- Uses the Google Identity Services token client in the browser; no backend (NG-5).
- Built and tested in **mock Google mode** (`architecture.md` → Mock Google mode): ACs 1–8 run against the fake token client and MSW handlers. The real GIS code path is written here but first exercised against Google in S-014.
- D-1 (Google Cloud project, OAuth client ID) and D-2 (registered origin) are **not** needed for this story; they move to S-014.
- See `architecture.md` → External integrations, Environment contract and Security / auth.
- Client ID comes from env (`VITE_…`), never hard-coded secrets.
- Test plan: [`docs/test-plans/S-001-google-sign-in.md`](../test-plans/S-001-google-sign-in.md)

## Implementation notes
*2026-12-07, `implement-story`.* `npm run ci` passes: typecheck, 52 Vitest tests (13 new for S-001), real build + `check:no-mock`, 26 Playwright tests (7 new S-001 specs × Chromium + WebKit). Test names carry the TC ids from [the test plan](../test-plans/S-001-google-sign-in.md).

| AC | Code | Tests (TC) |
|----|------|-----------|
| 1 | `features/auth/SignInScreen.tsx`, `features/auth/SignedIn.tsx`, `App.tsx`; `google/auth.ts` `initAuth()` makes no token request | TC-001, TC-002 (`src/features/auth/signIn.test.tsx`), TC-015 (`e2e/auth.spec.ts`) |
| 2 | `google/config.ts` `GOOGLE_SCOPES`, used by `initAuth()` | TC-003 (`src/google/auth.test.ts`) |
| 3 | `features/auth/AccountHeader.tsx` (rendered above every signed-in view) | TC-004 |
| 4 | Token kept in a module variable in `google/auth.ts` only (`getAccessToken()` for S-002) | TC-005 (E2E) |
| 5 | `AuthProvider.signOut()` clears the UI at once; `auth.signOut()` clears the token, then `revoke` | TC-006 (×2), TC-007 (E2E) |
| 6 | `access_denied` via `callback`, `popup_closed` / `popup_failed_to_open` via `error_callback` → readable `role="alert"` | TC-008 (×3 unit, ×1 E2E) |
| 7 | `google/csp.ts` (single source) → `cspMetaPlugin()` in `vite.config.mts` injects the `<meta>` at build time | TC-010, TC-011 (E2E) |
| 8 | Token is kept only after userinfo succeeds; on failure it is revoked and an error is shown | TC-009 |
| 9 | Mock badge in `AccountHeader.tsx`; real build checked by `check:no-mock` | TC-012, TC-013 (CI step) |

**Decisions and things to know**
- **There is no inventory store yet (S-002/S-003),** so "the store holds services" in AC 5 is tested with fixture data inside the `SignedIn` gate (TC-006). `?seed=` data isn't rendered yet, so the E2E DOM check in TC-007 only becomes meaningful once S-003 shows the list. **S-002 must clear the inventory store when auth status leaves `signed-in`.**
- **AC 3 "every screen":** there is one signed-in screen today; the header sits in the shared layout, so later views get it automatically.
- **Real mode:** the GIS script is loaded at start-up, so `requestAccessToken()` runs directly inside the click and the pop-up isn't blocked. If `VITE_GOOGLE_CLIENT_ID` is empty, the sign-in screen shows an error. This path is first exercised against Google in S-014.
- **The granted scope isn't checked** (the owner could untick Drive access on the consent screen). S-002 will then get a 403 from Drive; consider a clear message there.
- **TC-016 (UAT)** is for the owner: `npm run dev`, sign in, check the header and the mock badge, sign out.

## Definition of done
- [x] Code complete
- [x] Tests updated or added
- [x] Docs updated if user-visible (README → Mock Google mode: how to run in mock mode; OAuth setup steps move to S-014)
