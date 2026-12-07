# S-008 — Mark services as Critical

## Type
Feature

## Status
Draft

## Summary
As the owner, I flag the services that matter most (bank, BankID, insurance) as Critical so I can handle them first.

## PRD traceability
- Related: FR-012, NFR-007
- Wishes: W-005

## Acceptance criteria
1. Given a new service, when it is created, then it is not Critical.
2. Given any service, when the owner turns Critical on or off from the list row or the detail view, then the flag changes and is saved to Drive.
3. Given a Critical service, when it is shown in the list, then the flag is visible with an icon plus text or an accessible name ("Critical"), not colour alone.
4. Given keyboard-only use, when the owner focuses the Critical control (a toggle button with `aria-pressed`), then both Space and Enter toggle it.
5. Given the list at 360 px, when the Critical toggle is shown in a row, then its target is at least 24 × 24 px and its accessible name includes the service name (e.g. "Critical: Example Bank").

## Out of scope
- Suggesting Critical from category (A-6: manual only).
- Critical-first sorting (S-009).

## Notes
- Depends on S-004.

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
