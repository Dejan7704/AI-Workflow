# S-009 — Sort, filter and search the inventory

## Type
Feature

## Status
Draft

## Summary
As the owner, I see Critical services first and can narrow about 100 services down by status, *Tied to*, category, source or a search, so I always find the next one to handle.

## PRD traceability
- Related: FR-013, NFR-005, AC-R4
- Wishes: W-001, W-005

## Acceptance criteria
1. Given the list opens, when no sort is chosen, then Critical services come first, and within each group services are sorted by name (A→Z, compared with `Intl.Collator('sv', { sensitivity: 'base' })`, so "Åhléns" sorts after "Zalando").
2. Given the list, when the owner picks "Sort by status", then services are ordered `Not started`, `In progress`, `Done`, `Not moved`, then by name.
3. Given the status filter, when the owner selects one or more statuses (including `Not moved`), then only services with one of those statuses are shown.
4. Given any combination of status, "Critical only", *Tied to*, category, import source and search, when several are set at once, then only services matching **all** of them are shown (AND across filters, OR within a multi-select filter). *Tied to*, category and import source are multi-select, like status.
5. Given the search box, when the owner types text, then only services whose name or username contains it are shown. Matching is case-insensitive using Swedish rules (`toLocaleLowerCase('sv')`) and ignores leading and trailing spaces.
6. Given any filter or search is active, when the owner chooses "Clear filters", then all services are shown again with the default sort.
7. Given 300 services, when a filter or the search text changes, then the list updates in under 100 ms (measured as in S-003 AC 5).
8. Given filters remove every service, when the list is shown, then a "No services match" message is shown.
9. Given "Sort by status" is active, when the owner picks "Critical first", then the default sort is restored without clearing filters.

## Out of scope
- Password-cleanup filters (S-010).
- Saving filter choices between sessions.

## Notes
- Depends on S-005 and S-008 (status and Critical exist). Import-source values are "Manual" until import ships.
- At 360 px, filters sit in a collapsible "Filters (n)" panel (NFR-008). Showing a match count ("12 of 104", announced politely) is optional.

## Definition of done
- [ ] Code complete
- [ ] Tests updated or added
- [ ] Docs updated if user-visible
