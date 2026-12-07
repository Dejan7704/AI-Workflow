# Sizing: S-004 — Add, edit and delete a service by hand

## Verdict
Too large

## Rationale
- Touchpoints: `domain/inventory.ts` (add/edit/delete actions), `features/service-form` (fields, URL and name validation, a11y error handling), a new **detail view** (route or panel), delete confirmation `ui/Dialog`, list row activation, empty-state action.
- AC count and coupling: 10 ACs. The detail view (AC 8) is shared infrastructure that S-005, S-006, S-008 and S-010 all extend, so it should land and stabilise on its own.
- Test surface: form validation matrix (name, URL schemes), focus management, axe on form + dialog, Drive save via S-002b.

## Split proposal
### S-004a — Add a service
- ACs moved: 1, 2, 3, 4, 9, 10
- Demo: from an empty list → "Add service" → fill in the form → the service appears in the list.
- Owns the form, validation and a11y.
### S-004b — Service detail view, edit and delete
- ACs moved: 5, 6, 7, 8
- Demo: open a row → see its fields and settings link → edit → delete with confirmation.
- Reuses the S-004a form in edit mode.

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
- S-004b blocks S-005, S-006, S-008 and S-010a. Prioritise it.
- Both need S-002b for the "saved to Drive" parts of their ACs.
