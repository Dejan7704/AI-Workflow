# S-002 — Save the inventory to Google Drive automatically

## Type
Feature

## Status
Draft

## Summary
As the owner, I want every change saved automatically to one file in my private Google Drive. That way my progress survives reloads and device switches, and I can always see whether my latest edit is saved.

## PRD traceability
- Related: FR-016, NFR-001, NFR-006, R-6, AC-R5
- Wishes: W-007

## Acceptance criteria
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

## Out of scope
- Detecting edits made on another device (S-013).
- Offline editing with later sync (PRD Won't).

## Notes
- Depends on S-001.
- Drive v3 REST with `drive.file` scope only. The file is identified by a search on name among files the app created.
- Retry policy (AC 4) confirmed in story validation 2026-12-07; written back to PRD FR-016 (v3).
- iOS Safari does not reliably fire `beforeunload` (prd-validation should-fix 6). AC 7 applies to desktop browsers. On iOS the visible "Save failed — retry" / unsaved state is the safeguard.
- The save indicator uses `role="status"` so changes are announced politely.
- Sizing: candidate split into **load/create + schema** (ACs 1, 2, 10–12, 14) and **save queue + retry + indicator** (ACs 3–9, 13). Decide in `check-story-size`.
- Changed 2026-12-07 from test planning: AC 1 aligned with the `architecture.md` file shape (`updatedAt`); AC 14 makes the architecture rule on unknown and password-like fields testable.
- Test plan: [`docs/test-plans/S-002-drive-persistence.md`](../test-plans/S-002-drive-persistence.md)

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added (Drive calls mocked, e.g. MSW)
- [ ] Docs updated if user-visible
