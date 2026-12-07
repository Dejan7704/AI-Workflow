# Story validation: S-010 — Track password clean-up per service

- Story file: docs/stories/S-010-password-cleanup-tracking.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Owner decisions (2026-12-07)
- Order enforced: "Password removed from contact notes" is disabled until "Password saved in Google Password Manager" is ticked. Unticking "saved" asks to confirm and unticks both. A file that breaks the order shows a warning and is not changed automatically. Applied as story ACs 6–8 and PRD FR-018 (v3). This replaces the optional warning in nice-to-have 1.

## Findings

### Blockers
- None.

### Should-fix
1. **AC 4 uses the wrong checkbox for "notes can be cleared".** FR-021(b) says a contact's notes can be cleared once **every** service from it has its password **in Google Password Manager**. AC 4 uses "Password removed from contact notes: not ticked". That only tells the owner the notes are *already* empty of those entries. The signal FR-018 asks for ("shows when a placeholder contact's notes can be cleared completely") is: import source = X, and "Password saved in GPM: not ticked" gives no results.
2. **AC 4's explanation isn't testable.** "…meaning that contact's notes can be cleared" is a rationale, not an observable result. Either drop it, or make it a real UI hint (e.g. "All passwords from 'Services A–E' are in Google Password Manager. You can clear that contact's notes.") with its own AC.
3. **AC 4 can't be tested properly until import ships.** Until then, the only import source is "Manual", and manual services have no contact notes. Say so, so that `test-story` doesn't record it as a gap.

### Nice-to-have
1. **Lock-out guard.** Ticking "Password removed from contact notes" while "Password saved in GPM" is unticked suggests the owner may have deleted the only copy of the password. A non-blocking warning would be cheap. This is out-of-PRD, so ask the owner before adding it.
2. AC 5 is hard to test as worded. A clearer version: "The detail view and the Drive JSON contain no password input or password value; the controls are plain checkboxes."

## Suggested edits (concrete)
- AC 4 → "Given the import-source filter is set to one source and 'Password saved in Google Password Manager: not ticked' is set, when no services match, then 'No services match' is shown. *(Testable end to end once import ships; until then, test with fixture services that have `importSource: "Services A–E"`.)*"
- Optional new AC 6 (owner to confirm) → "Given 'Password saved in Google Password Manager' is unticked, when the owner ticks 'Password removed from contact notes', then a non-blocking warning reads 'Save the password in Google Password Manager first.'"
- AC 5 → "Given the detail view and the Drive JSON, when inspected, then they contain no password input or password value."

## PRD alignment
- FRs: FR-018 (ACs 1–4), FR-017 (AC 5). R-3 mitigation.
- Out-of-PRD: optional AC 6 needs the owner's OK.
- Dependencies: S-009 (filters) is named. S-004 (detail view) is implied. Add it. No cycles.
- Gaps: FR-021 (post-import reminder) is correctly held back with import.
- NFR touchpoints: security (no password values), a11y (checkbox labels).
