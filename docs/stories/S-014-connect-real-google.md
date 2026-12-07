# S-014 — Connect to real Google

## Type
Chore

## Status
Draft

## Summary
As the owner, I can use the app against my **real private Google account and Drive**, after a one-time setup and a recorded smoke test. This shows that sign-in, saving, token renewal and the two-device conflict check work outside mock mode. It is the **gate** before the app holds real data: until it passes, the app runs only in mock mode.

## PRD traceability
- Related: D-1, D-2, NFR-002, NFR-003, NFR-009, NFR-010, R-6, R-7, AC-R5, AC-R8; verifies FR-015, FR-016, FR-019 against real Google
- Wishes: W-007

## Acceptance criteria
1. Given the Google Cloud project, when it is inspected, then the Drive API is enabled. There is an OAuth 2.0 **Web** client whose only authorised JavaScript origin is `http://localhost:5173`. The consent screen is in **Testing** mode, its only test user is the owner's private account, and its scopes are exactly `drive.file`, `openid`, `email`, `profile` (NFR-002, NFR-010).
2. Given the repo, when the docs are read, then they describe steps that can be repeated for AC 1 and for setting `VITE_GOOGLE_MODE=real` and `VITE_GOOGLE_CLIENT_ID` in `.env.local`. No client ID, secret or token is committed (`git grep` for `apps.googleusercontent.com` finds only placeholder text).
3. Given `VITE_GOOGLE_MODE=real`, when the app is opened, then the GIS script loads from `accounts.google.com`, the browser console shows no CSP violations, and the mock-mode badge is **not** shown.
4. Given real mode on laptop Chrome, laptop Safari and iPhone Safari, when the owner signs in with the private account, then the header shows that account's email. Signing out clears the data, and revoking access removes the app from the account's third-party access list (S-001).
5. Given a first sign-in with no data file, when sign-in completes, then `service-migration-tracker.json` appears in the root of My Drive. After a test service is added and the page reloads and the owner signs in again, the service is still there (AC-R5, S-002a/b).
6. Given a signed-in session older than the token lifetime (about 1 hour), when an edit is made, then it is saved, either after a silent renewal or after the owner signs in again in the pop-up, and no edit is lost (S-002c).
7. Given the app open on the laptop and on the iPhone with the same file, when both devices edit and the second device saves, then the second device reports a conflict and offers to reload, and neither edit is silently lost (AC-R8, S-013).
8. Given each smoke-test step in AC 3–7, when it is run, then the result (pass/fail, browser, device, date) is recorded in `docs/stories/S-014-connect-real-google-test.md`. Any failure is fixed, or logged as a bug story that blocks real data.
9. Given the smoke test is complete, when the test data is removed (test service deleted or file trashed), then the owner may start entering real data. Until AC 8 passes in full, the README states "**Do not enter real data**".

## Out of scope
- Hosting on a public origin (PRD OQ-8). This story registers `localhost` only; a hosted origin is a later chore.
- Google app verification (not needed in Testing mode, NFR-010).
- A warning when signing in with the work domain (OQ-7: not built).
- Any code changes beyond fixes the smoke test finds. Real-mode code paths are written in S-001, S-002 and S-013.

## Notes
- Depends on S-001, S-002a/b/c and S-013 (the order lists it last, but it can move earlier any time after S-002c + S-013).
- Needs the owner, in person: creating the Cloud project, using the private Google account and using the iPhone can't be automated. Testing-mode tokens and consent may expire after 7 days; if so, the owner signs in again (R-6).
- The iPhone has to reach the laptop's dev server. `localhost` doesn't work from the phone, so AC 4 and AC 7 on iPhone need either a tunnel or LAN origin added as a second authorised origin, or an early static host. Pick one and record it in the docs, and update `architecture.md` if the origin list changes.
- R-7: during AC 4, check that the account shown is the **private** one.

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added (smoke test recorded per AC 8)
- [ ] Docs updated if user-visible (Google setup steps, real-mode run instructions, "no real data until S-014" gate)
