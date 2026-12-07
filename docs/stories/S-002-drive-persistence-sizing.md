# Sizing: S-002 — Save the inventory to Google Drive automatically

## Verdict
Too large

## Rationale
- Touchpoints: `google/drive.ts` (find/create/read/write), `domain/schema.ts` (parse, validate, password-field stripping, version handling), `state/InventoryProvider.tsx` (load on sign-in), `state/saveQueue.ts` (debounce, single-flight, back-off retry, 401 renewal via `google/auth`), the save indicator UI and the `beforeunload` hook.
- AC count and coupling: 13 ACs across three separable concerns (load, steady-state save, failure recovery). Each has its own demo and its own failure modes.
- Test surface: MSW scenarios for every HTTP path, fake timers for debounce and back-off (2/4/8/16/30 s), Playwright for reload (AC 8), `beforeunload` (AC 7) and storage inspection (AC 13).
- The story's own notes and its validation (nice-to-have 4) both flag the size.

## Split proposal
### S-002a — Load or create the Drive file (read-only path)
- ACs moved: 1, 2, 10, 11, 12, 13, 14 (AC 14 added after sizing, from test planning)
- Demo: sign in → the file is created or loaded → services are shown. A corrupt or newer-version file never gets written.
- Owns `google/drive.ts` find/create/read and `domain/schema.ts`.
### S-002b — Auto-save with indicator
- ACs moved: 3, 7, 8, 9 (and re-run AC 13 as a regression)
- Demo: edit → "Saving…" → "Saved" → reload → the edit is still there.
- Owns write + `saveQueue` debounce/single-flight, `role="status"` indicator, `beforeunload`.
- Keep the write function open for the S-013 version check.
### S-002c — Save failures: retry, manual retry, token renewal
- ACs moved: 4, 5, 6
- Demo: simulate 503 / offline / 401 → back-off → "Save failed — retry" → recovery with no lost edit.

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
- S-002a needs the `Service` type and defaults (S-003 AC 8) for schema validation. Either build S-003 first, or build `domain/service.ts` as part of S-002a and have S-003 reuse it.
- S-002c can run in parallel with S-004 to S-008. It must land before the app is used with real data.
- S-013 depends on S-002b (write path) and touches the same indicator. Don't build them in parallel.
- No feature flag needed. Schema is v1, so there is no migration.
