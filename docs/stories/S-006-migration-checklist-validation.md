# Story validation: S-006 — Migration checklist per service

- Story file: docs/stories/S-006-migration-checklist.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass**

## Findings

### Blockers
- None.

### Should-fix
- None.

### Nice-to-have
1. AC 2 depends on the **detail view**, which S-004 should own (see the S-004 validation, should-fix 1). The dependency on S-004 is already named, so nothing changes here once S-004 is updated.
2. Name the stored keys (`loginEmail`, `loginPhone`, `twoFactor`, `recovery` in `architecture.md`) in the notes, so the test can check the Drive JSON directly.
3. NFR-008: four items with four states each must fit at 360 px. A segmented control may need to wrap or become a select.
4. Group each item's choices so a screen reader announces them as a group (e.g. a `fieldset` with a `legend` "2FA method").

## Suggested edits (concrete)
- Notes add → "Stored as `checklist: { loginEmail, loginPhone, twoFactor, recovery }` (`architecture.md`)."
- AC 3 add → "…and each item's choices are a labelled group (e.g. a `radiogroup` named after the item)."

## PRD alignment
- FRs: FR-010 (ACs 1, 2, 4). NFR-007 (AC 3).
- Dependencies: S-004 (named). No cycles. S-007 builds on this. Correctly out of scope here.
- Gaps: none.
- NFR touchpoints: a11y covered. Responsiveness is a nice-to-have.
