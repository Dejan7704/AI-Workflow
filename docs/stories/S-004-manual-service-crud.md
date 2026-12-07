# S-004 — Add, edit and delete a service by hand

## Type
Feature

## Status
Draft

## Summary
As the owner, I can add services that are missing from my notes, correct details, and remove entries that don't belong, so the inventory matches reality. The form never asks for a password.

## PRD traceability
- Related: FR-002, FR-003, FR-017
- Wishes: W-001, W-007

## Acceptance criteria
1. Given the list, when the owner chooses "Add service", fills in a name and saves, then a new service appears in the list with `importSource` "Manual" and the FR-002 defaults for every field left empty.
2. Given the add or edit form, when the name is empty or only spaces, then saving is blocked and the name field shows an error.
3. Given the add or edit form, when `accountSettingsUrl` is set to a value that is not a valid `http://` or `https://` URL (e.g. `javascript:alert(1)` or `ftp://x`), then saving is blocked with an error on that field; an empty value is allowed.
4. Given the form, when it is shown, then it offers name, category (the 11 FR-002 values), username, *Tied to* (Work phone / Work email / Both / Unknown) and account-settings URL, and has no password input.
5. Given an existing service, when the owner edits a field and saves, then the list shows the new value and the change is saved to Drive (S-002).
6. Given an existing service, when the owner chooses "Delete", then a confirmation is shown; confirming removes it from the list and from Drive, cancelling leaves it unchanged.
7. Given a saved account-settings URL, when the service is viewed, then the URL is shown as a link that opens in a new tab with `rel="noopener noreferrer"`.
8. Given the list, when the owner activates a row (click, tap or Enter), then the service's **detail view** opens, showing every FR-002 field this story covers, with Edit and Delete actions. Later stories (S-005, S-006, S-008, S-010) add their controls to this view.
9. Given the form, when it is used with a keyboard or screen reader, then every field has a visible label, validation errors are linked to their field and announced, and focus moves to the first invalid field on a failed save.
10. Given an empty inventory, when the list is shown, then the empty state (S-003 AC 2) offers "Add service".

## Out of scope
- Status, checklist, Critical and password-cleanup fields (S-005, S-006, S-008, S-010).
- Undo after delete.

## Notes
- Depends on S-003 (list and model) and S-002 (persistence).
- Form must pass automated a11y checks (AC-R6) and be usable at 360 px (NFR-008).
- The saved name is trimmed. Duplicate names are allowed for manual entry (FR-007 de-duplicates only on import).
- Delete is offered in the detail view.

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
