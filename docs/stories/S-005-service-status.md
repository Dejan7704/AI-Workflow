# S-005 — Track each service's status, including "Not moved"

## Type
Feature

## Status
Draft

## Summary
As the owner, I set each service's status as I work through it, and I can mark services I'm dropping as "Not moved" so they stay visible with a clear label instead of disappearing.

## PRD traceability
- Related: FR-009, NFR-007
- Wishes: W-003

## Acceptance criteria
1. Given a new service, when it is created, then its status is `Not started`.
2. Given any service, when the owner opens the status control in the detail view, then it offers `Not started`, `In progress`, `Done` and `Not moved`.
3. Given a service in any status, when the owner picks any other status except `Done`, then the status changes and is saved to Drive.
4. Given a service with status `Not moved`, when it is shown in the list or the detail view, then the label "Service cancelled / not moved to private" is visible as text.
5. Given a `Not moved` service, when the list is shown, then the service is still in the list, and its status shows as the text "Not moved" next to the label.
6. Given S-007 has not shipped, when the status control is shown, then `Done` is visible but disabled, with an accessible explanation. (Replaced by S-007 AC 6 once S-007 ships.)
7. Given keyboard-only use, when the status control has focus, then every status can be chosen without a mouse.

## Out of scope
- Rules for entering `Done` (S-007).
- Filtering by status (S-009).

## Notes
- Depends on S-004.
- **Release coupling with S-007** (not a dependency cycle): until the Done gate exists, `Done` is disabled (AC 6), so S-3 (0 services Done while still on a work contact) can't be broken.

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
