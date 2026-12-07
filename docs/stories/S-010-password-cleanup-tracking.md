# S-010 — Track password clean-up per service

## Type
Feature

## Status
Draft

## Summary
As the owner, I tick off when each service's password is saved in Google Password Manager and removed from the placeholder contact's notes, so I can tell when a contact's notes are safe to clear.

## PRD traceability
- Related: FR-018, FR-017, R-3
- Wishes: W-008

## Acceptance criteria
1. Given a new service, when it is created, then "Password saved in Google Password Manager" and "Password removed from contact notes" are both unticked.
2. Given a service's detail view, when the owner ticks or unticks either box, then the change is saved to Drive.
3. Given the list filters, when the owner filters on either checkbox (ticked / not ticked), then only matching services are shown, and this combines with the other S-009 filters.
4. Given the import-source filter is set to one source and "Password saved in Google Password Manager: not ticked" is set, when no services match, then "No services match" is shown. *(Testable end to end once import ships; until then, test with fixture services that have `importSource: "Services A–E"`.)*
5. Given the detail view and the Drive JSON, when they are inspected, then they contain no password input or password value; the controls are plain checkboxes.
6. Given "Password saved in Google Password Manager" is not ticked, when the detail view is shown, then "Password removed from contact notes" is disabled, with the visible hint "Save the password in Google Password Manager first".
7. Given both boxes are ticked, when the owner unticks "Password saved in Google Password Manager", then the app asks for confirmation; confirming unticks both boxes, cancelling leaves both ticked.
8. Given a Drive file in which a service has "removed from contact notes" ticked but "saved in Google Password Manager" not ticked, when it is loaded, then the service is shown with both boxes as stored and a warning on that service ("Removed from notes before saving in Google Password Manager — check that the password is not lost"). Data is not changed automatically.

## Out of scope
- Any link to Google Password Manager itself.
- Post-import reminder (FR-021, held back with import).

## Notes
- Depends on S-009 (filters) and S-004 (detail view).
- **Decided 2026-12-07 (owner, in story validation):** saving in Google Password Manager must come before removing from contact notes (ACs 6–8). Written back to PRD FR-018 (v3).

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
