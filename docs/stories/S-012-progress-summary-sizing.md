# Sizing: S-012 — Progress summary against final day and cutoff

## Verdict
Too large

## Rationale
- Touchpoints: `features/summary` (desktop panel + sticky compact bar at 360 px that expands on tap), count selectors, `domain/deadline.ts` (working days, final-day-passed, cutoff states), selective `aria-live`.
- AC count and coupling: 12 ACs. Two independent parts: **counts** (depend on S-005/S-008) and **date state** (depends on S-011). The date logic has seven edge cases, and that's where the risk is.
- Test surface: table-driven date tests with a mocked clock, RTL for counts, a Playwright layout check at 1280 × 800 and 360 px.

## Split proposal
### S-012a — Summary counts
- ACs moved: 1, 2, 3, 8, 9
- Demo: the panel or sticky bar shows resolved and unresolved Critical counts and updates live.
### S-012b — Days left and cutoff state
- ACs moved: 4, 5, 6, 7, 10, 11, 12
- Mostly one pure function `deadlineState(today, finalDay)` with a table of tests, plus one line in the S-012a panel.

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
- S-012a depends on S-005 and S-008. S-012b depends on S-011 and S-012a (to render). They are parallel in logic, but S-012b plugs into S-012a's panel.
- Validation should-fix 4 and 5 are listed as open, but story AC 1 already names 1280 × 800 and the compact bar. Update the validation file.
