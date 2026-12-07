# S-012 — Progress summary against final day and cutoff

## Type
Feature

## Status
Draft

## Summary
As the owner, I always see how many services are resolved, how many Critical ones are still open, and how many working days I have left, so I can tell if I'm on track before the work contacts stop.

## PRD traceability
- Related: FR-014, FR-024, NFR-007, AC-R9
- Wishes: W-004, W-005

## Acceptance criteria
1. Given the main view at 1280 × 800, when it is shown, then the summary is visible without scrolling. At 360 px, a compact summary bar (e.g. "5/10 · 2 Critical · 4 days") stays visible while scrolling and expands on tap. *(Compact form at 360 px is a deliberate reading of FR-014 "always visible".)*
2. Given 10 services with 3 `Done`, 2 `Not moved`, 4 `In progress` and 1 `Not started`, when the summary is shown, then it reads "5 of 10 resolved" and shows each status count.
3. Given 4 Critical services, of which 1 is `Done` and 1 is `Not moved`, when the summary is shown, then it shows "2 unresolved Critical".
4. Given the final day is 2026-12-31, when the date is mocked to 2026-12-07, then it shows "19 working days left"; mocked to 2026-12-28, it shows "4 working days left".
5. Given the final day is 2026-12-31, when the date is mocked to 2026-12-31, then it shows "Final day today".
6. Given the date is mocked to 2027-01-01, when the summary is shown, then it shows "Cutoff passed".
7. Given any date, when the summary is shown, then the cutoff is shown as "Work phone/email off after 31 Dec 24:00".
8. Given the owner changes a status or Critical flag, when the change is made, then the summary updates without a reload.
9. Given an empty inventory, when the summary is shown, then it reads "0 of 0 resolved" without errors.
10. Given the final day is set to 2026-12-23, when the date is mocked to 2026-12-28, then it shows "Final day passed — 4 days to cutoff"; mocked to 2026-12-31, it shows "Final day passed — cutoff tonight 24:00". (Days to cutoff = calendar days from today to 2026-12-31, counting both.)
11. Given the final day is 2026-12-31, when the date is mocked to Sat 2026-12-26, then it shows "4 working days left" (Mon–Fri from today up to and including the final day).
12. Given a custom final day that falls on a weekend (e.g. Sun 2026-12-27), when the date is mocked to that day, then it shows "Final day today"; mocked to Wed 2026-12-23, it shows "3 working days left".

## Out of scope
- Reminders or notifications (PRD Won't).

## Notes
- Depends on S-005, S-008, S-011.
- Working days count Mon–Fri, including today and the final day.
- Use singular forms: "1 working day left", "1 unresolved Critical".
- Don't announce every count change with `aria-live`; announce only state changes (e.g. "Final day today").
- **Decided 2026-12-07 (owner, in story validation):** the "final day passed, cutoff not yet" state and weekend handling. See ACs 10–12. Written back to PRD FR-014 and AC-R9 (v3).

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added (with mocked dates)
- [ ] Docs updated if user-visible
