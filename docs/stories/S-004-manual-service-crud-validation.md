# Story validation: S-004 — Add, edit and delete a service by hand

- Story file: docs/stories/S-004-manual-service-crud.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Findings

### Blockers
- None.

### Should-fix
1. **No story owns the "detail view".** S-004 AC 7 ("when the service is viewed"), S-005, S-006, S-008 and S-010 all refer to a **detail view**, but no story says that it exists, how it is opened or how it differs from the edit form. S-004 is the first story that needs it, so it should own it: opening a row from the list (via S-003 AC 7) shows the detail view with an Edit action. This also closes S-003's "opened" gap.
2. **No AC for keyboard and screen-reader use of the form.** The notes mention axe (AC-R6), but there is no AC for labelled fields, errors tied to their fields (`aria-describedby`) and focus moving to the first error. NFR-007 applies.

### Nice-to-have
1. AC 2: also say that the saved name is trimmed.
2. AC 3: say explicitly that `javascript:`, `data:` and other schemes are rejected. The http/https rule already implies it, but naming it makes the security intent testable.
3. Duplicate names: say they are allowed for manual entry. FR-007 de-duplicates only on import.
4. AC 6: say where Delete is available (detail view, list row or both).
5. NFR-008: the form must be usable at 360 px.

## Suggested edits (concrete)
- New AC 0 (first) → "Given the list, when the owner activates a row (click, tap or Enter), then the service's **detail view** opens, showing every FR-002 field this story covers, with Edit and Delete actions. Later stories add controls to this view."
- New AC 8 → "Given the form, when it is used with a keyboard or screen reader, then every field has a visible label, validation errors are linked to their field and announced, and focus moves to the first invalid field on a failed save."
- AC 3 add → "…values such as `javascript:alert(1)` or `ftp://x` are rejected."

## PRD alignment
- FRs: FR-003 (ACs 1, 5, 6), FR-002 (ACs 3, 4), FR-017 (AC 4: no password input).
- Dependencies: S-003 and S-002 (named). No cycles.
- Gaps: none. The out-of-scope list correctly defers status, checklist, Critical and password-cleanup fields to their own stories.
- NFR touchpoints: security (URL scheme, `rel="noopener noreferrer"`), a11y (form; add AC 8), responsiveness (360 px).
