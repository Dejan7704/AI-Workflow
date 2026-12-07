# S-013 — Don't overwrite edits made on another device

## Type
Feature

## Status
Draft

## Summary
As the owner working on both laptop and phone, I never silently lose edits because one device saved over the other's changes.

## PRD traceability
- Related: FR-019, NFR-006, AC-R8
- Wishes: W-007 (New)

## Acceptance criteria
1. Given the Drive file has not changed since this device last loaded or saved it, when a save runs, then the file is written as normal.
2. Given the Drive file was changed by another device since this device last loaded or saved it, when this device tries to save, then it does not write, and the owner sees a message that the data was changed elsewhere.
3. Given that message, when the owner chooses "Reload", then the app warns that this device's unsaved changes will be discarded, and after confirming it loads and shows the latest file from Drive.
4. Given that message, when the owner does not reload, then the local changes stay visible, the indicator shows "Changed on another device", and no further automatic write is attempted until the owner reloads.
5. Given two devices with the app open (simulated with two clients against a mocked Drive), when both edit and save in turn, then neither device's saved edit is lost without the owner being told.

## Out of scope
- Automatic merging of changes.
- Real-time sync between devices.
- Overwriting the other device's changes ("keep mine").

## Notes
- Depends on S-002.
- The conflict state counts as unsaved for the `beforeunload` prompt (S-002 AC 7).
- The reload warning (AC 3) should say how many local changes will be lost (e.g. "3 unsaved changes on this device will be lost"). The conflict message is announced (`role="alert"`).
- Drive v3 has no reliable conditional write, so the check reads `version`/`modifiedTime` before writing. A small race window remains, accepted for a single user (prd-validation nice-to-have 3).

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
