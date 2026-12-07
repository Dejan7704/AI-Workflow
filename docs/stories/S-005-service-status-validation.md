# Story validation: S-005 — Track each service's status, including "Not moved"

- Story file: docs/stories/S-005-service-status.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Findings

### Blockers
- None.

### Should-fix
1. **AC 2 and AC 3 leave `Done` undefined.** AC 2 says the control offers `Done`. AC 3 excludes `Done` from what is tested. The notes say "Done must not be selectable, or ship with S-007". So the behaviour of the `Done` option in this story is set only by a note. Turn the note into an AC. Recommended: in S-005, `Done` is shown but **disabled**, with the text "Needs the Done gate (S-007)". S-007 then enables it. This lets S-005 ship alone without breaking S-3. The alternative is to merge S-005 and S-007; raise that in `check-story-size`.
2. **Where is the status control?** The story says "the status control" without saying whether it is in the list row, the detail view or both. AC 4 mentions both for the label, but not for the control.
3. **No keyboard AC for the control.** NFR-007 requires keyboard use. Add an AC as in S-006 AC 3 and S-008 AC 4.

### Nice-to-have
1. The release coupling with S-007 isn't a cycle: S-007 depends on S-005, and S-005 only shares a *release* with S-007. Call it "release coupling" in the notes so that `check-story-size` doesn't read it as a cycle.
2. AC 4: also say that the status itself shows as text ("Not moved") next to the label, so the label isn't the only signal.

## Suggested edits (concrete)
- New AC 6 → "Given S-007 has not shipped, when the status control is shown, then `Done` is visible but disabled, with an accessible explanation. Once S-007 ships, this AC is replaced by S-007 ACs 1–2."
- AC 2 → "Given any service, when the owner opens the status control **in the detail view** (and, optionally, the list row), then it offers…"
- New AC 7 → "Given keyboard-only use, when the status control has focus, then every status can be chosen without a mouse."
- Notes: replace "Release together with S-007" with "Release coupling with S-007 (not a dependency cycle): see AC 6."

## PRD alignment
- FRs: FR-009 (ACs 1–5). NFR-007 (AC 4, plus new AC 7). Supports S-3 through the coupling with S-007.
- Dependencies: S-004 (named; detail view, see S-004 validation). Release coupling with S-007. No cycle.
- Gaps: "excluded from the Done gate" (FR-009) is tested in S-007 AC 4. That is fine.
- NFR touchpoints: a11y (status as text, keyboard).
