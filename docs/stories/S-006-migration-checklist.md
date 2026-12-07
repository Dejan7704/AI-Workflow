# S-006 — Migration checklist per service

## Type
Feature

## Status
Draft

## Summary
As the owner, I record, for each service, whether its login email, login phone, 2FA method and recovery contact still point at work or have moved to private, so I know exactly what's left before the work contacts are switched off.

## PRD traceability
- Related: FR-010, NFR-007
- Wishes: W-006

## Acceptance criteria
1. Given a new service, when it is created, then its checklist has four items, *Login email*, *Login phone*, *2FA method* and *Recovery contact*, each set to `Unknown`.
2. Given a service's detail view, when the owner sets an item, then the choices are `Unknown`, `Work`, `Private` and `N/A`, and the chosen state is saved to Drive.
3. Given checklist states are shown, when they are rendered, then each state is shown as text (not colour alone), every item can be set using only the keyboard, and each item's choices are a labelled group (e.g. a `radiogroup` named after the item).
4. Given a service is reloaded from Drive, when its detail view opens, then the checklist shows the states that were saved.

## Out of scope
- Blocking `Done` based on the checklist (S-007).

## Notes
- Depends on S-004 (detail view).
- Stored as `checklist: { loginEmail, loginPhone, twoFactor, recovery }` (`architecture.md`).
- At 360 px, the four-state choice may wrap or become a select (NFR-008).

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
