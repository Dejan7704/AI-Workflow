# Story validation: S-001 — Sign in with private Google account

- Story file: docs/stories/S-001-google-sign-in.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Findings

### Blockers
- None.

### Should-fix
1. **Sign-out doesn't require revoking the token (AC 5).** `architecture.md` says sign-out calls `google.accounts.oauth2.revoke`, clears the in-memory token and clears the store. AC 5 checks only the DOM and browser storage, so an implementation that hides the UI but keeps a live token in memory would pass.
2. **AC 5 depends on data that S-001 cannot produce.** "Services are shown" needs S-002 (load) and S-003 (list). As written, AC 5 can't be tested until those stories land. State that the test seeds the in-memory store with fixture services.
3. **AC 7 doesn't say which build it applies to.** According to the architecture, the CSP is enforced only in `vite build` / `vite preview` output. The dev server allows inline scripts. Without this, a tester inspecting `npm run dev` would see AC 7 fail.
4. **Stale note.** "`docs/architecture.md` still leaves auth and external integrations blank": this is no longer true. The architecture now defines the GIS token client, the scopes, userinfo, the CSP and the sign-out steps. Replace the note with a pointer to those sections.

### Nice-to-have
1. AC 1: add "no token request is made until the owner clicks the button". This rules out an automatic pop-up on page load, which browsers block anyway.
2. If the userinfo call fails after a token has been granted, the app can't show the account (R-7). Treat that as an error and stay signed out, rather than showing a blank header.
3. AC 3: add "with the visible label 'Signed in as …'". The address alone is easy to miss, and spotting the work account is R-7's whole mitigation.

## Suggested edits (concrete)
- AC 5 → "Given the owner is signed in and the store holds services (fixture data in tests), when the owner clicks 'Sign out', then `google.accounts.oauth2.revoke` is called with the token, the in-memory token is cleared, the sign-in button is shown again, no service name or username remains in the DOM, and nothing is in browser storage."
- AC 7 → "Given the production build is served (`vite preview`), when its response headers or `<meta http-equiv>` are inspected, then the CSP matches the policy in `architecture.md` (Security / auth), and no other third-party script loads."
- New AC 8 → "Given the token is granted but the userinfo request fails, when sign-in completes, then an error is shown and the app stays signed out."
- Notes: replace the architecture bullet with "See `architecture.md` → External integrations, Environment contract and Security / auth."

## PRD alignment
- FRs: FR-015 (fully covered by ACs 1–6). NFR-001 (token in memory: AC 4), NFR-002 (scopes: AC 2), NFR-003 (CSP: AC 7). R-7 mitigation (account shown: AC 3).
- Dependencies: none on other stories. External: D-1 and D-2 are named. No cycles.
- Gaps: none against the PRD. OQ-7 (domain warning) is correctly out of scope.
- NFR touchpoints: security (strong), a11y (sign-in button and error message need to pass axe, as in AC-R6; implied by the DoD).
