# S-003 — View the inventory list

## Type
Feature

## Status
Draft

## Summary
As the owner, I see every service I need to move in one list, with the key facts on each row, so I know at a glance what's in the inventory, on laptop or phone.

## PRD traceability
- Related: FR-001, FR-002 (data model), NFR-005, NFR-007, NFR-008
- Wishes: W-001, W-006, W-007, W-008

## Acceptance criteria
1. Given the inventory holds services, when the list is shown, then each row shows name, category, username, *Tied to*, Critical flag and status.
2. Given the inventory is empty, when the list is shown, then an empty-state message "No services yet" is shown. (The "Add service" action is added in S-004.)
3. Given a service with no username, when its row is shown, then the username cell is blank or shows "—", not "undefined" or "null".
4. Given the Critical flag and status, when they are displayed, then each is shown with text or an accessible label, not by colour alone.
5. Given 300 services are loaded, when the list first renders, then it finishes in under 1 s (measured in Playwright on the `vite preview` build, from data loaded to last row painted).
6. Given a 360 px wide viewport, when the list is shown, then every field on a row can be read without horizontal scrolling of the page (`document.documentElement.scrollWidth <= 360`).
7. Given keyboard-only use, when the owner tabs through the list, then every row is reachable in order and has a visible focus indicator. (Opening a row is added in S-004.)
8. Given the stored service model, when it is inspected in code and in the Drive JSON, then it has the FR-002 fields plus `id`, `createdAt` and `updatedAt` (`architecture.md`), with defaults `category: Other`, `tiedTo: Unknown`, `critical: false`, `status: Not started`, all four checklist items `Unknown`, `passwordInGpm: false`, `passwordRemovedFromContacts: false`, and no password field.

## Out of scope
- Adding, editing, deleting (S-004).
- Sorting, filtering, search (S-009).
- Import (held back, see PRD validation blocker).

## Notes
- Depends on S-002 for loading data. Can be built against fixture data first.
- This story defines the shared service type (FR-002) used by every later story, and is the single source of its defaults. The "new service" defaults in S-005, S-006, S-008 and S-010 restate them for testing.
- Test plan: [`docs/test-plans/S-003-inventory-list.md`](../test-plans/S-003-inventory-list.md)

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added (incl. automated a11y check on the list)
- [ ] Docs updated if user-visible
