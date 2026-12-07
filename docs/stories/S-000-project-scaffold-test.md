# Test report: S-000 — Project scaffold, test harness and mock Google mode

- Date: 2026-12-07 · Node v26.14.0 · npm 11.21.3 · macOS (Darwin 27.2)
- Testing guide: `docs/testing-guide.md`, read before mapping and running. Its commands and layout are followed: colocated `src/**/*.test.ts(x)`, Playwright in `e2e/` on `vite preview` of the mock build, MSW for HTTP, axe in both layers.
- Test plan: none. `create-testplan` was run for S-001–S-003 only, so this report maps tests straight to the story's ACs and there are no TC-ids or F-ids.

## Commands run
- GitHub Actions on `Dejan7704/AI-Workflow` PR #1 (ubuntu-latest, Node 26): **success**, all steps green (covers AC 14).
- `npx vitest run src/test/scaffold.test.ts` → 11 passed (new tests).
- Mutation check on the new tests: added a `localStorage` call to `src/App.tsx` and set `strictPort: false` → 2 failed as expected (AC 1, AC 12); files restored byte for byte.
- `npm run ci` (= `npm run typecheck && npm test && npm run build && npm run check:no-mock && npm run e2e`) → exit 0:
  - `tsc --noEmit`: 0 errors
  - `vitest run`: **8 files, 39 tests passed**
  - `vite build` (real) → `check:no-mock`: OK
  - `playwright test`: **12 passed** (6 specs × Chromium, WebKit)
- From `implement-story` (same session, unchanged code): `node scripts/check-no-mock.mjs dist-mock` on the mock build → exit 1 (expected); a second `npx vite` → exit 1 "Port 5173 is already in use"; `npm install` under Node 22.23.5 → `EBADENGINE`.

## AC / feature coverage
| AC # | Feature (F#) | Plan TC-id (if any) | Evidence (test name / file) | Status |
|------|--------------|---------------------|-----------------------------|--------|
| 1 | — | — | `src/test/scaffold.test.ts` › "AC 1: uses port 5173 with strictPort…"; manual: second dev server exits 1 "Port 5173 is already in use" | ✅ Pass |
| 2 | — | — | `scaffold.test.ts` › "AC 2: declares engines.node '>24.0' and makes npm treat a mismatch as an error"; manual: `npm install` on Node 22.23.5 → `EBADENGINE` | ✅ Pass |
| 3 | — | — | `scaffold.test.ts` › "AC 3" (4 tests: React 19.2 only at runtime, pinned tooling present, no Google client library, TS strict) | ✅ Pass |
| 4 | — | — | `src/App.test.tsx` › "AC 4: renders the app heading", "AC 4: has no axe violations"; `src/test/axe.test.tsx` › "reports a real violation" (proves the axe check can fail) | ✅ Pass |
| 5 | — | — | `e2e/smoke.spec.ts` › "AC 5: the placeholder page loads and has no serious or critical axe violations" (Chromium + WebKit, mock build on `vite preview`) | ✅ Pass |
| 6 | — | — | `src/google/mock/handlers.test.ts` › "AC 6" (2 tests: owner@example.test for an issued token; 401 for missing, unknown or revoked); `smoke.spec.ts` › "AC 6: userinfo is answered in the browser by MSW" | ✅ Pass |
| 7 | — | — | `src/google/mock/fakeTokenClient.test.ts` › "AC 7" (4 tests: token at once with no `window.open`, override argument, revoke, installs as `window.google.accounts.oauth2`) | ✅ Pass |
| 8 | — | — | `handlers.test.ts` › "AC 8" (4 tests: find → create → read → write → version check, version raised on every write, 404/401, reset empties); `smoke.spec.ts` › "AC 8 + AC 9: … a reload empties it" | ✅ Pass |
| 9 | — | — | `src/google/mock/params.test.ts` › "AC 9" (3 tests); `App.test.tsx` › "AC 9: shows mock-mode problems as a visible alert"; `smoke.spec.ts` › "AC 8 + AC 9", "AC 9: an unknown seed fixture shows a visible error" | ✅ Pass |
| 10 | — | — | `src/google/mock/scenarios.test.ts` › "AC 10" (all 5 scenarios, via `server.use(…)` or the fake token client); `params.test.ts` › "AC 10" (2 tests); `smoke.spec.ts` › "AC 10: ?mockScenario=userinfo-fails…" | ✅ Pass |
| 11 | — | — | `scripts/check-no-mock.test.ts` › "AC 11" (4 tests: pass, worker file fails, fake client fails, missing folder); `npm run check:no-mock` on the real `dist/` → OK; on `dist-mock/` → exit 1 | ✅ Pass |
| 12 | — | — | Mock mode: `smoke.spec.ts` › "AC 12: nothing is written to browser storage (apart from MSW's tab-id list)" (Chromium + WebKit). Real mode: `scaffold.test.ts` › "AC 12 (real mode): no file in src/ outside mock and test code references a storage API" | ✅ Pass (AC amended, see risks) |
| 13 | — | — | `scaffold.test.ts` › "AC 13" (3 tests: `.env.example`, `.env.local` ignored, folder and file layout) | ✅ Pass |
| 14 | — | — | `.github/workflows/ci.yml` ran on [PR #1 in the fork](https://github.com/Dejan7704/AI-Workflow/pull/1): [run 47919839346](https://github.com/Dejan7704/AI-Workflow/actions/runs/47919839346), 2026-12-07, **success**. Every step passed: `npm ci`, Playwright install `--with-deps` (Chromium + WebKit), typecheck, `npm test`, real build, `check:no-mock`, E2E. | ✅ Pass |

## Gaps filled
- AC 1, 2, 3 and 13 were covered only by manual checks or inspection. They now have automated regression tests in `src/test/scaffold.test.ts`.
- AC 12 was tested only in mock mode. A static test now checks that app code (outside mock and test code) never touches a storage API, which covers the real build.
- The `VITE_GOOGLE_MODE` defaults (architecture → Environment contract) behind AC 9–11 are now unit-tested (`resolveGoogleMode`).

## Failures fixed
- None in this run. During `implement-story` the AC 12 E2E test failed on MSW's `msw:active-clients:*` Cache API entry; resolved by amending AC 12 (see the story's Implementation notes).

## Remaining risks / follow-ups
- **AC 12 amendment:** in mock mode, MSW keeps one Cache API entry of browser-tab ids. The test checks that it holds no token or inventory data. The owner should confirm the amended wording; the alternative is patching MSW's worker.
- **`architecture.md`:** the sentence about excluding `public/mockServiceWorker.js` is out of date (the worker comes from `msw/vite` in mock builds only). Suggest a one-line update.
- **The strict AC 12 E2E check isn't run on the real build:** the real build can't sign in without Google (S-014). It is covered by the static source check instead.
- **`vitest-axe` 0.1:** an old, unmaintained package with manual matcher wiring. If it breaks with a future Vitest, replace it with direct `axe-core` calls (no architecture change needed beyond the package name).
