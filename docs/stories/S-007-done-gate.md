# S-007 — Block "Done" while a work contact remains

## Type
Feature

## Status
Draft

## Summary
As the owner, I can't mark a service Done while its login, 2FA or recovery still relies on my work phone or email (or I haven't checked). That stops me from locking myself out after the cutoff.

## PRD traceability
- Related: FR-011, FR-009, FR-010, S-3, AC-R3, R-2
- Wishes: W-003, W-006

## Acceptance criteria
1. Given every checklist item is `Private` or `N/A`, when the owner sets the status to `Done`, then the status becomes `Done` and is saved.
2. Given one or more checklist items are `Work` or `Unknown`, when the owner tries to set the status to `Done`, then the status does not change and a message names each blocking item (e.g. "2FA method: Work, Recovery contact: Unknown"). The message is announced to assistive technology (`role="alert"`).
3. Given a `Done` service, when the owner changes any checklist item to `Work` or `Unknown`, then the status changes to `In progress`, the owner sees a message saying why (e.g. "Status set back to In progress: 2FA method is now Work"), and both changes are saved.
4. Given a `Not moved` service, when any checklist item is changed, then the status stays `Not moved`.
5. Given a Drive file containing a service with status `Done` and any checklist item `Work` or `Unknown` (e.g. edited outside the app), when it is loaded, then that service is shown as `In progress`, the owner is told which services changed, and the change is saved with the next normal save (never while the file is open read-only).
6. Given this story ships, when the status control is shown, then `Done` is enabled (this replaces S-005 AC 6).
7. Given a `Not moved` service with any checklist item `Work` or `Unknown`, when the owner sets the status to `Done`, then it is rejected as in AC 2.

## Out of scope
- Any automatic check against the third-party service.

## Notes
- Depends on S-005 and S-006. Ship with S-005 (see S-005 notes).
- AC 5 is a safeguard derived from S-3 and R-2. **Confirmed by the owner 2026-12-07** in story validation; written back to PRD FR-011 (v3).

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
