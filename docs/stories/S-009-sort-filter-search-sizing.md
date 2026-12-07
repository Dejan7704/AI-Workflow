# Sizing: S-009 — Sort, filter and search the inventory

## Verdict
Too large

## Rationale
- Touchpoints: `domain/sortFilter.ts` (collator sort, status sort, search, multi-filter AND/OR), list toolbar, five multi-select filters, collapsible "Filters (n)" panel at 360 px, clear action.
- AC count and coupling: 9 ACs. The filter panel (four multi-selects + Critical-only + responsive panel) is the bulk of the UI work and can ship after sort and search.
- Test surface: pure domain tests (Swedish collation, `toLocaleLowerCase('sv')`), RTL for the controls, a Playwright perf check (< 100 ms at 300 rows).

## Split proposal
### S-009a — Sort and search
- ACs moved: 1, 2, 5, 7, 8, 9
- Demo: Critical first, "Sort by status", type to search, "No services match".
### S-009b — Filters
- ACs moved: 3, 4, 6 (and re-run AC 7 for filter changes)
- Demo: status / Critical-only / *Tied to* / category / source filters combined, "Clear filters", collapsible panel at 360 px.

## Execution order (backlog-wide)
1. **S-000** — project scaffold, test harness and mock Google mode (enabler, proposed; reason: no `src/`, `package.json` or `e2e/` exists yet, and mock mode removes the need for D-1/D-2 until S-014)
2. **S-001** — sign-in (reason: every Drive call needs the token)
3. **S-003** — list + service model (reason: defines `domain/service.ts`, which S-002a schema validation needs; buildable on fixtures) — *parallel with S-001*
4. **S-002a** — load/create + schema (reason: highest-risk integration; data-loss guard before any write)
5. **S-002b** — save queue + indicator (reason: every edit story saves to Drive)
6. **S-004a** — add service
7. **S-004b** — detail view, edit, delete (reason: detail view is the host for S-005/006/008/010a)
8. **S-005** + **S-006** + **S-008** — *parallel*; S-005 is release-coupled with S-007
9. **S-007** — Done gate (ship together with S-005)
10. **S-002c** — save failure handling (can move earlier; must land before real-data use) — *parallel with 6–9*
11. **S-013** — overwrite protection (reason: extends the S-002b/c write path)
12. **S-011** — final day settings — *parallel with 6–11, needs only S-002b*
13. **S-009a** — sort + search
14. **S-009b** — filters
15. **S-010a** — password clean-up ticks — *parallel with S-009a/b, needs only S-004b*
16. **S-010b** — clean-up filters
17. **S-012a** — summary counts — *parallel after S-005 + S-008*
18. **S-012b** — days-left / cutoff line
19. **S-014** — connect to real Google (D-1/D-2, proposed; must be done before the app holds real data; can move earlier any time after S-002c + S-013)

## Notes
- `sortFilter.ts` should expose one `applyView(services, {sort, search, filters})` function so S-009b and S-010b only add predicates.
- S-010b depends on S-009b.
