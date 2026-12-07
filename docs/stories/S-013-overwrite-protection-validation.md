# Story validation: S-013 — Don't overwrite edits made on another device

- Story file: docs/stories/S-013-overwrite-protection.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass**

## Findings

### Blockers
- None.

### Should-fix
- None.

### Nice-to-have
1. **Name the indicator state.** AC 4 says the indicator "shows them as not saved". The architecture names that state `Changed on another device`. Use that name so the test and the code agree.
2. **Auto-save while in conflict.** Say that the save queue does not try to write again while the conflict is unresolved, and that further edits stay local. Otherwise the 2/4/8 s back-off from S-002 could keep showing the conflict message.
3. **The `beforeunload` prompt in conflict state.** S-002 AC 7 covers "unsaved or failed". Say that the conflict state counts as unsaved.
4. **No "overwrite anyway".** FR-019 offers only reload. Add it to Out of scope, so nobody adds a "Keep mine" button that would lose the other device's edits.
5. AC 3: show how many local changes will be discarded (e.g. "3 unsaved changes on this device will be lost"). This makes the trade-off concrete for the owner.

## Suggested edits (concrete)
- AC 4 → "…then the local changes stay visible, the indicator shows 'Changed on another device', and no further automatic write is attempted until the owner reloads."
- Out of scope add → "Overwriting the other device's changes ('keep mine')."
- Notes add → "The conflict state counts as unsaved for the `beforeunload` prompt (S-002 AC 7)."

## PRD alignment
- FRs: FR-019 (ACs 1–4). NFR-006. AC-R8 (AC 5).
- Dependencies: S-002 (named). No cycles. It interacts with S-007 AC 5 (a status corrected on load is a local change, and is subject to this check).
- Gaps: none. The race window is accepted and documented (PRD nice-to-have 3).
- NFR touchpoints: reliability (main), a11y (the conflict message must be announced).
