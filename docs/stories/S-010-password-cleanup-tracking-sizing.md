# Sizing: S-010 — Track password clean-up per service

## Verdict
Too large (because of its dependencies, not its size). Split so the main value isn't blocked by S-009.

## Rationale
- Touchpoints: two booleans in the reducer, two checkboxes with an order rule and a confirmation in the detail view, a load-time warning, two filters in the S-009 panel.
- AC count and coupling: 8 ACs. ACs 3 and 4 (filters) are the only ones that need S-009b. The rest need only S-004b. Keeping them together holds back the tick-off feature until the filter panel exists.
- Test surface: RTL + axe for checkboxes and the dialog, a fixture load for AC 8, filter unit tests.

## Split proposal
### S-010a — Tick off password clean-up
- ACs moved: 1, 2, 5, 6, 7, 8
- Depends on S-004b only.
### S-010b — Filter on password clean-up
- ACs moved: 3, 4
- Depends on S-009b and S-010a. Small: two predicates and two controls in the existing panel.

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
- S-010b is small. If S-009b is already done when S-010 starts, keep S-010 whole instead.
