# Story validation: S-007 — Block "Done" while a work contact remains

- Story file: docs/stories/S-007-done-gate.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Owner decisions (2026-12-07)
- AC 5 kept, extended to `Unknown`, saved with the next normal save, never while read-only. Applied to the story and PRD FR-011 (v3).

## Findings

### Blockers
- None. ACs 1–3 map one-to-one onto FR-011 and AC-R3.

### Should-fix
1. **AC 5 isn't in the PRD (derived).** It is a good safeguard for S-3 and R-2: a `Done` service that has a `Work` item in the file is a lock-out risk. **Recommendation: keep it**, marked "derived from S-3". It needs two clarifications to be testable and safe:
   - Is the corrected status **saved back** to Drive? Recommended: yes, on the next normal save. It must not create a write of its own, and it must not write when the file is read-only (S-002, higher `schemaVersion`).
   - Does it also apply to `Unknown`? FR-011 treats `Unknown` like `Work`, so yes. AC 5 currently names only `Work`.
2. **AC 2 says "a message", without saying how it is announced.** For NFR-007, the rejection message must reach screen-reader users (`role="alert"` or an `aria-live` region). Otherwise a keyboard user only sees that the status didn't change.
3. **S-005 AC 6 (proposed) must be removed here.** If S-005 ships with `Done` disabled, this story must enable it. Say so in an AC, so that the disabled state isn't left behind.

### Nice-to-have
1. Say that the gate applies from **any** status, including `Not moved` → `Done`. ACs 1–2 imply it, but `Not moved` is the one status excluded elsewhere (AC 4).
2. AC 3: give example wording for the message, as AC 2 does (e.g. "Status set back to In progress: 2FA method is now Work").

## Suggested edits (concrete)
- AC 5 → "Given a Drive file containing a service with status `Done` and any checklist item `Work` or `Unknown`, when it is loaded, then the service is shown as `In progress`, the owner is told which services changed, and the change is saved with the next normal save (never while the file is read-only). *(Derived from S-3 and R-2; not in the PRD.)*"
- AC 2 add → "…and the message is announced to assistive technology (`role="alert"`)."
- New AC 6 → "Given this story ships, then `Done` is enabled in the status control (it replaces S-005 AC 6)."
- New AC 7 → "Given a `Not moved` service with any item `Work` or `Unknown`, when the owner sets `Done`, then it is rejected as in AC 2."
- Notes: replace "confirm in validate-story that it's wanted" with "Confirmed in validation 2026-12-07: keep, derived from S-3."

## PRD alignment
- FRs: FR-011 (ACs 1–3), FR-009 (AC 4: Not moved excluded). AC-R3. S-3 and R-2 mitigation.
- Out-of-PRD: AC 5 is derived. The rationale is above. Record it in the PRD under FR-011 at the next revision.
- Dependencies: S-005 and S-006 (named). Release coupling with S-005. No cycles.
- NFR touchpoints: a11y (announce rejection and rollback). Reliability (AC 5 interacts with S-002 read-only mode and the S-013 conflict check).
