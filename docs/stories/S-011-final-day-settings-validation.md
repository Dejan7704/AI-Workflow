# Story validation: S-011 — Final day and cutoff settings

- Story file: docs/stories/S-011-final-day-settings.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Owner decisions (2026-12-07)
- Past final day allowed with a warning; weekend final day allowed. Applied to story AC 3 and PRD FR-024 (v3). Should-fix 3 (reset stores `null`) and 4 (observable time-zone AC) are still open.

## Findings

### Blockers
- None.

### Should-fix
1. **Open question: may the final day be in the past?** This affects what the owner can enter, and S-012 has to show the result. Decide now. **Recommended: allow it, with a warning** ("This date has passed"). Blocking it would also stop the owner from re-saving Settings after the date has passed.
2. **Can the final day fall on a weekend?** FR-024 defines the *default* as the last weekday, but says nothing about a custom date. S-012's "working days left" assumes a weekday. **Recommended: allow any date on or before 2026-12-31.** S-012 counts Mon–Fri up to and including that date.
3. **AC 5 doesn't say how the reset is stored.** The architecture stores `settings.finalDayOverride`. Reset should set it to `null`, not write `2026-12-31`. Otherwise, if OQ-10 changes the default later, the owner's reset value won't follow it.
4. **AC 6 isn't observable as worded.** "When it is compared with the current time" names no visible result. Tie it to something visible, e.g. with the system time zone set to `Europe/Stockholm` and the time mocked to 2026-12-31 23:30 local time, the app treats the cutoff as not passed.

### Nice-to-have
1. The date input needs a visible label and an error linked to the field (NFR-007). The native `<input type="date">` works on iOS Safari.
2. The cutoff is shown as "2026-12-31 24:00" here and as "31 Dec 24:00" in S-012 AC 7. Pick one format.

## Suggested edits (concrete)
- AC 3 → "Given Settings, when the owner sets a final day on or before 2026-12-31 (any day of the week) and saves, then it is stored as `settings.finalDayOverride` and saved to Drive. If the date is before today, a warning 'This date has passed' is shown, but saving is allowed."
- AC 5 → "…then `finalDayOverride` is set to `null` and the final day shown is the computed default (2026-12-31)."
- AC 6 → "Given the device time zone is `Europe/Stockholm` and the time is mocked to 2026-12-31 23:30 local, when the cutoff state is evaluated, then the cutoff has not passed. At 2027-01-01 00:00 local, it has."
- Notes: delete the "Open: past dates" bullet once AC 3 is updated.

## PRD alignment
- FRs: FR-024 (ACs 1–6). A-7.
- Dependencies: S-002 (named). No cycles. S-012 depends on this story.
- Gaps: PRD nice-to-have 6 (validation and time zone) is resolved by the edits above. Record it in the PRD. OQ-10 is still open and may change the default in AC 1.
- NFR touchpoints: a11y (date input), responsiveness (Settings at 360 px).
