# Sizing: S-001 — Sign in with private Google account

## Verdict
Right-sized (on condition that project bootstrap is moved to a separate enabler, S-000)

## Rationale
- Touchpoints: `google/auth.ts`, `google/config.ts`, `features/auth`, app header (incl. mock-mode badge, AC 9), build-time CSP injection, Playwright against `vite preview` of the mock build.
- AC count and coupling: 9 ACs (AC 9, the mock-mode badge and real-build check, is small), all on one flow (sign in → header → sign out). One clear demo: sign in, see "Signed in as …", sign out, nothing left behind.
- Test surface: Vitest + the shared MSW handlers (userinfo) and the fake token client from S-000, Playwright Chromium + WebKit for AC 4, AC 5 and AC 7.
- **Hidden work:** the repo has no `package.json`, `src/` or `e2e/` yet. As the first story, S-001 would also have to set up Vite 7.3, React 19.2 + React Compiler, Tailwind, TS strict, Vitest + RTL + MSW + vitest-axe, Playwright (2 browsers) and `.env.example`. That roughly doubles the story and mixes tooling risk with OAuth risk.

## Split proposal
Not a split of S-001's ACs. Add an enabler before it:
### S-000 — Project scaffold and test harness (Chore, no product ACs)
- Repo layout per `architecture.md`, pinned stack, `engines` Node > 24, `server.strictPort` on 5173.
- Vitest (merged with the Vite config), `vitest-axe`, Playwright on `vite build --mode mock` + `vite preview` (Chromium + WebKit), `.env.example` with `VITE_GOOGLE_MODE=mock`.
- **Mock Google mode** (`architecture.md` → Mock Google mode): `google/mock/fakeTokenClient.ts`, MSW handlers for userinfo + Drive with an in-memory file, MSW browser worker in dev, `?seed=` and `?mockScenario=`, CI check that the real `dist/` has no mock code.
- Done = `npm test` and `npm run e2e` pass on a placeholder page.
- CSP injection can sit here or stay with S-001 AC 7. Keep the **AC** in S-001.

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
- No longer depends on D-1/D-2: built in mock Google mode. Real Google is verified in S-014.
- No migration and no feature flag.

## Follow-up story (proposed)
### S-014 — Connect to real Google (Chore + verification)
- Create the Google Cloud project, OAuth Web client ID, Drive API, consent screen in Testing mode with the owner as test user (D-1); register `http://localhost:5173` (D-2).
- Set `VITE_GOOGLE_MODE=real` + client ID in `.env.local`; document the setup steps.
- Manual smoke test with real Google on laptop (Chrome, Safari) and iPhone Safari: sign in/out and revoke (S-001), file created in My Drive and reloaded (S-002a/b), token renewal after ~1 h (S-002c AC 6), two-device conflict (S-013, PRD AC-R8).
- Done = the smoke test passes and is recorded. **Gate:** no real data in the app before this.
