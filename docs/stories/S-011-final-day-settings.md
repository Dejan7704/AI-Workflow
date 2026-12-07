# S-011 — Final day and cutoff settings

## Type
Feature

## Status
Draft

## Summary
As the owner, I have a planning deadline (the final day) that defaults to my last working day, and I can move it earlier, while the real cutoff when work phone and email stop stays fixed.

## PRD traceability
- Related: FR-024, A-7
- Wishes: W-004

## Acceptance criteria
1. Given no final day has been set, when Settings is opened, then the final day shows 2026-12-31 (the last Mon–Fri on or before 2026-12-31).
2. Given Settings, when it is shown, then the cutoff is shown as "2026-12-31 24:00" and cannot be edited.
3. Given Settings, when the owner sets a final day earlier than 2026-12-31 (any day of the week, weekends included) and saves, then that date is used and saved to Drive. If the date is before today, a warning "This date has passed" is shown, but saving is allowed.
4. Given Settings, when the owner enters a final day after 2026-12-31, then saving is blocked with an error.
5. Given a custom final day was saved, when the owner chooses "Reset to default", then `settings.finalDayOverride` is set to `null` and the final day shown is the computed default (2026-12-31).
6. Given the device time zone is `Europe/Stockholm` and the time is mocked to 2026-12-31 23:30 local, when the cutoff state is evaluated, then the cutoff has not passed; at 2027-01-01 00:00 local, it has.
7. Given the final day input, when it is used with a keyboard or screen reader, then it has a visible label and any error is linked to the field and announced.

## Out of scope
- Showing days left (S-012).
- Public holidays (A-7: ignored).
- Work email/phone settings (FR-020, held back with import).

## Notes
- Depends on S-002 (settings live in the same Drive JSON).
- **Decided 2026-12-07 (owner, in story validation):** a past final day is allowed with a warning; a weekend final day is allowed (S-012 handles the count). Written back to PRD FR-024 (v3).
- OQ-10 (is 31 Dec a working day for the owner?) may change the default.

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
