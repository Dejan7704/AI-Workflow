# Story validation: S-002 — Save the inventory to Google Drive automatically

- Story file: docs/stories/S-002-drive-persistence.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Findings

### Blockers
- None. Every AC is testable with Drive mocked (MSW).

### Should-fix
1. **Nothing covers a corrupt or unexpected file on load, and the risk is data loss.** `architecture.md` says `schema.ts` validates on load, a file with a higher `schemaVersion` opens **read-only**, and fields named like a password are dropped. None of this is in an AC. The dangerous case: the file exists but won't parse, the app treats it as empty, auto-saves and overwrites the owner's data. That breaks NFR-006.
2. **Multiple matching files.** The architecture says "use the most recently modified one and show a warning". This isn't in an AC.
3. **The retry policy is still marked "Open".** The architecture has a proposed default: back-off 2/4/8/16/30 s, then manual retry. 401 → renew the token. Other 4xx → stop and show the error. Validation is the place to confirm it, so **accept it** and write it into AC 4. Leaving it in the notes makes AC 4 ("retries automatically") unbounded.
4. **AC 6 and the architecture describe token expiry differently.** AC 6 says "the owner is asked to sign in again". The architecture says "401 → renew token, then retry". With the GIS token client, renewal may need a pop-up, and a pop-up needs a user gesture. Reconcile them: try to renew, and if that needs interaction, show a "Sign in again" prompt with the edits kept.
5. **Edits made during a write.** The architecture says only one write runs at a time, and changes made during a write trigger one more write. No AC covers this, and it is the most likely way to lose an edit silently.
6. **Notes say "should" about `schemaVersion`.** This is part of the file contract (`schemaVersion: 1`, `settings.finalDayOverride: null`, `services: []`). Put it in AC 1.

### Nice-to-have
1. AC 3 says "changes anything in the inventory or settings", but S-002 has no editing UI. Say that the test triggers changes through a store action.
2. AC 7: name the browsers ("desktop Chrome and Safari") and note that iOS Safari relies on the indicator, as the notes already say.
3. NFR-001 strict reading: add an AC that no inventory data is written to browser storage *during* the session either, not only after sign-out. The architecture already says "No browser storage".
4. Size: load/create, debounce, single-flight queue, retry, token renewal, `beforeunload` and schema validation add up to a lot. Check this in `check-story-size`. A natural split is **load/create + schema** and **save queue + retry + indicator**.

## Suggested edits (concrete)
- AC 1 → "…then that file exists in My Drive root holding `{ "schemaVersion": 1, "settings": { "finalDayOverride": null }, "services": [] }`, and the app shows an empty inventory."
- AC 4 → "Given a save fails with a network error, HTTP 429 or 5xx, then the indicator shows 'Save failed — retry', the edit stays visible, and the app retries after 2, 4, 8, 16 and 30 s. After the fifth failure it stops and waits for the owner's 'retry'. Given HTTP 4xx other than 401/429, then it stops at once and shows the error."
- AC 6 → "Given the access token has expired (HTTP 401), when a save is attempted, then the app tries to renew the token. If renewal needs the owner, a 'Sign in again' prompt is shown. Unsaved edits stay in the UI and are saved once renewal succeeds."
- New AC 9 → "Given a write is in progress, when the owner makes another change, then a second write runs after the first finishes, and the Drive file ends up holding both changes."
- New AC 10 → "Given the Drive file cannot be parsed or fails schema validation, when it is loaded, then the app shows an error, does **not** write to the file, and offers to retry the load."
- New AC 11 → "Given the file has a `schemaVersion` higher than the app supports, when it is loaded, then it is shown read-only with a warning, and no save is attempted."
- New AC 12 → "Given more than one `service-migration-tracker.json` created by the app exists, when loading, then the most recently modified one is used and a warning is shown."
- Notes: delete the two "Open" bullets once ACs 4 and 6 are updated. Move `schemaVersion` into AC 1.

## PRD alignment
- FRs: FR-016 (ACs 1–5, 8). NFR-006 (ACs 4–7, plus new 9–10). NFR-001 (token expiry without losing edits, R-6). AC-R5 (AC 8).
- Dependencies: S-001 (named). No cycles. S-013 adds the conflict check to the same save path. Keep the write function's interface open for it.
- Gaps: the retry policy is PRD nice-to-have 4. Resolved here by adopting the architecture's default. Record it back in the PRD.
- NFR touchpoints: reliability (main), security (token handling), a11y (the save indicator must be announced politely: `role="status"`).
