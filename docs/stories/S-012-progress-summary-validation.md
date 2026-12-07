# Story validation: S-012 — Progress summary against final day and cutoff

- Story file: docs/stories/S-012-progress-summary.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions** (resolve should-fix 1 before `implement-story`)

## Owner decisions (2026-12-07)
- "Final day passed — N days to cutoff" / "…cutoff tonight 24:00" and Mon–Fri counting from a weekend today. Applied as story ACs 10–12 and PRD FR-014 / AC-R9 (v3). Should-fix 1–3 resolved; 4–5 (desktop viewport, 360 px deviation) still open.

## Findings

### Blockers
- None. The existing ACs are testable. AC 4's numbers check out: Mon 7 Dec to Thu 31 Dec, counting both ends, is 19 weekdays, and 28 to 31 Dec is 4.

### Should-fix
1. **The state "final day passed, cutoff not yet" is undefined.** This is PRD gap should-fix 5. S-011 lets the owner set an earlier final day (and, as recommended there, a date in the past), so this state *will* happen. Without an AC, the summary might show "0 working days left", a negative number, or nothing. Proposed:
   - today is after the final day and on or before 2026-12-31 → "Final day passed — *N* days to cutoff" (calendar days, including today);
   - on 2026-12-31 → "Final day passed — cutoff tonight 24:00".
2. **Weekend "today" is undefined.** Proposed: count Mon–Fri from today up to and including the final day. Sat 2026-12-26 → "4 working days left".
3. **Final day on a weekend** (custom, as allowed by S-011): counting ends at the last weekday on or before it, and "Final day today" shows on that weekend date itself.
4. **AC 1's "desktop" has no size.** Name the viewport (e.g. 1280 × 800) so "visible without scrolling" can be tested.
5. **AC 1 is weaker than FR-014.** FR-014 says "always visible". AC 1 says "stays reachable" at 360 px. That's a reasonable change for a small screen, but record it as a deliberate deviation, e.g. a sticky compact bar ("5/10 · 2 Critical · 4 days") that expands on tap.

### Nice-to-have
1. Singular forms: "1 working day left", "1 unresolved Critical".
2. Don't use `aria-live` for every count change (too noisy). Announce only the state changes (e.g. "Final day today").

## Suggested edits (concrete)
- New AC 10 → "Given the final day is set to 2026-12-23, when the date is mocked to 2026-12-28, then it shows 'Final day passed — 4 days to cutoff'; mocked to 2026-12-31, it shows 'Final day passed — cutoff tonight 24:00'."
- New AC 11 → "Given the final day is 2026-12-31, when the date is mocked to Sat 2026-12-26, then it shows '4 working days left'."
- New AC 12 → "Given the final day is 2026-12-30, when the date is mocked to 2026-12-30, then it shows 'Final day today'; mocked to 2026-12-29, it shows '2 working days left'."
- AC 1 → "Given the main view at 1280 × 800, the summary is visible without scrolling. At 360 px, a compact summary bar stays visible while scrolling *(deliberate deviation from FR-014 'always visible': compact form)*."
- Notes: replace both "Open" bullets with "Resolved in validation 2026-12-07: see ACs 10–12. Feed back to PRD FR-014 / AC-R9."

## PRD alignment
- FRs: FR-014 (ACs 1–9), FR-024 (ACs 4–6). AC-R9 (ACs 4–6). NFR-007.
- Gaps: PRD should-fix 5 is resolved here by a proposal. **The owner must confirm the wording, and the PRD must be updated** (FR-014 and AC-R9), because this adds user-visible text that isn't in the PRD.
- Dependencies: S-005, S-008, S-011 (named). No cycles.
- NFR touchpoints: a11y (text, not colour; restrained live announcements), responsiveness (360 px).
