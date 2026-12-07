# S-000 — Project scaffold, test harness and mock Google mode

## Type
Chore

## Status
Done. All 14 ACs pass; AC 14 verified by the GitHub Actions run on PR #1. See [S-000-project-scaffold-test.md](S-000-project-scaffold-test.md).

## Summary
As the developer, I have a runnable project with the pinned stack, the full test harness and a **mock Google mode**. With it, every product story from S-001 to S-013 can be built, tested and demoed with no Google Cloud project and no registered origin. Without it, the first story would have to set up the tooling and OAuth at the same time. The owner gets no new feature from this story, but every later story is faster and safer to build.

## PRD traceability
- Related: NFR-001, NFR-003, NFR-009, D-1/D-2 (deferred to S-014); `architecture.md` → Tech stack, Repository layout, Environment contract, Mock Google mode; `testing-guide.md`
- Wishes: none directly (enabler)

## Acceptance criteria
1. Given a fresh clone on Node 24 or later, when `npm install` and then `npm run dev` are run, then a placeholder page is served on `http://localhost:5173`. If port 5173 is taken, the dev server fails instead of picking another port (`server.strictPort`).
2. Given Node earlier than 24, when `npm install` is run, then it warns or fails because of the `engines` field (`"node": ">24.0"`).
3. Given the repo, when `package.json` is read, then the runtime and dev dependencies match the pinned stack in `architecture.md` (React 19.2, Vite 7.3.x, TypeScript strict, Tailwind, React Compiler, Vitest, RTL, user-event, MSW, `vitest-axe`, Playwright, `@axe-core/playwright`). There is no `gapi` or other Google client library and no other runtime dependency.
4. Given the repo, when `npm test` is run, then Vitest runs with the Vite config merged in, the `jsdom` (or `happy-dom`) environment and `src/test/setup.ts`. It passes with at least one component test of the placeholder page, which includes a `vitest-axe` check with no violations.
5. Given the repo, when `npm run e2e` is run, then Playwright builds with `vite build --mode mock`, serves it with `vite preview`, and passes one smoke spec in **Chromium and WebKit**. The spec loads the page, finds the placeholder heading by role and runs `@axe-core/playwright` with no serious or critical violations.
6. Given mock mode (`VITE_GOOGLE_MODE=mock`), when the page calls the userinfo URL with any bearer token issued by the fake token client, then MSW answers in the browser with `owner@example.test`. The same `src/google/mock/handlers.ts` module is used by the Vitest setup and by the Playwright mock build.
7. Given mock mode, when `fakeTokenClient.initTokenClient(…).requestAccessToken()` is called, then the callback receives a fake access token at once (no pop-up). `revoke` is available with the same surface as `google.accounts.oauth2`.
8. Given mock mode, when the Drive handlers are called (find, create, read, write and the `fields=version` metadata call from `architecture.md` → Data stores), then they act on one in-memory file. Each write raises `version`, and the file is gone after a page reload.
9. Given mock mode, when the page is opened with `?seed=<fixture-name>` for a fixture in `src/test/fixtures/`, then the in-memory Drive file starts with that fixture's content. An unknown fixture name shows a visible error and seeds nothing.
10. Given mock mode, when the page is opened with `?mockScenario=` set to each of `consent-denied`, `userinfo-fails`, `drive-5xx`, `drive-401` or `conflict`, then the fake token client or the MSW handlers return that failure. A Vitest test covers each scenario through `server.use(…)`.
11. Given the real build (`vite build`, `VITE_GOOGLE_MODE=real`), when `npm run check:no-mock` is run on `dist/`, then it passes. When either `mockServiceWorker` or `fakeTokenClient` is present in `dist/`, it fails with a non-zero exit code (proved by a test or a deliberate negative run).
12. Given either mode, when the app runs, then nothing is written to `localStorage`, `sessionStorage`, IndexedDB, cookies or the Cache API. The one exception is MSW's own `msw:active-clients:*` Cache API entry in **mock mode only**, which may hold only a list of browser-tab ids (no token, no inventory data). The Playwright smoke spec checks this. *(Amended 2026-12-07 during implementation: MSW 3's worker always keeps this entry; see Implementation notes.)*
13. Given the repo, when it is inspected, then `.env.example` exists with `VITE_GOOGLE_MODE=mock` and an empty `VITE_GOOGLE_CLIENT_ID`, `.env.local` is git-ignored, and the `src/` folders match `architecture.md` → Repository layout (empty folders may hold a placeholder file).
14. Given a pull request, when CI runs, then it runs `npm test`, `npm run e2e` (Chromium + WebKit), the real build and `check:no-mock` on Node 24 or later, and fails if any of them fails.

## Out of scope
- Sign-in UI, "Signed in as …" header and the mock-mode badge (S-001 AC 9).
- Content-Security-Policy injection: keep the **AC** in S-001 AC 7. The build hook may be added here if that is simpler.
- Drive load/create logic, schema and save queue (S-002a/b/c). This story provides only the mock **endpoints** they call.
- Anything that needs a real Google Cloud project (S-014).
- Hosting and deployment (PRD OQ-8).

## Notes
- No dependencies: first in the execution order. Unblocks S-001 and S-003, which can run in parallel after it.
- The fixtures for `?seed=` start small: an empty inventory and a few services in the `architecture.md` JSON shape. Later stories add fixtures as they need them.
- Mock code is loaded only through `if (import.meta.env.VITE_GOOGLE_MODE === 'mock') await import('./mock/…')`. `public/mockServiceWorker.js` must be excluded from the real build (`architecture.md` → Mock Google mode).
- AC 11 provides the `check:no-mock` script and its CI step. S-001 AC 9 still asserts the same outcome for the real sign-in code, so it isn't duplicate work.
- If any pinned version cannot be installed as listed, stop and update `architecture.md` first. Don't substitute silently.

## Implementation notes
*2026-12-07, `implement-story`.* `npm run ci` passes locally: typecheck, 28 Vitest tests, real build + `check:no-mock`, and 12 Playwright tests (6 specs × Chromium + WebKit).

| AC | Where | Evidence |
|----|-------|----------|
| 1 | `vite.config.mts` (`server.strictPort`, port 5173) | Manual: a second `npx vite` exits 1 with "Port 5173 is already in use". |
| 2 | `package.json` `engines` + `.npmrc` `engine-strict=true` | Manual: `npm install` under Node 22.23 fails with `EBADENGINE … Required: {"node":">24.0"}`. |
| 3 | `package.json` | React 19.2.9, Vite 7.3.8, `@vitejs/plugin-react` 5.2.0 (6.x needs Vite 8), `babel-plugin-react-compiler` 1.0.0 (compiler output seen in `dist/`), Tailwind 4.3.5, TypeScript 7.0.2 strict, Vitest 5.1.2, MSW 3.0.9, `vitest-axe` 0.1.0, Playwright 1.65.2, `@axe-core/playwright` 4.14.1. No Google client library. |
| 4 | `vitest.config.mts` (merges `vite.config.mts`), `src/test/setup.ts`, `src/App.test.tsx`, `src/test/axe.test.tsx` | `npm test`. |
| 5 | `playwright.config.mts`, `e2e/smoke.spec.ts` | `npm run e2e`. |
| 6 | `src/google/mock/handlers.ts` (+ `src/test/server.ts`, `browser.ts`) | `handlers.test.ts`; E2E "AC 6". |
| 7 | `src/google/mock/fakeTokenClient.ts`, `src/google/gisTypes.ts` | `fakeTokenClient.test.ts`. |
| 8 | `src/google/mock/driveStore.ts`, `handlers.ts` | `handlers.test.ts`; E2E "AC 8 + AC 9" (reload empties the file). |
| 9 | `src/google/mock/params.ts`, `src/test/fixtures/` (`empty`, `sample`), `src/App.tsx` alert | `params.test.ts`, `App.test.tsx`; E2E "AC 9". |
| 10 | `scenario.ts`, `scenarioHandlers` in `handlers.ts`, fake token client | `scenarios.test.ts` (all 5); E2E "AC 10". |
| 11 | `scripts/check-no-mock.mjs` | `scripts/check-no-mock.test.ts` (pass, 2 × fail, missing folder); manual: real `dist/` OK, mock build fails as expected. |
| 12 | No app code uses storage | E2E "AC 12" (Chromium + WebKit). |
| 13 | `.env.example`, `.gitignore`, `src/` folders (`.gitkeep`) | Inspection. |
| 14 | `.github/workflows/ci.yml` | Green on GitHub: PR #1, run 47919839346. |

**Decisions and deviations**
- **MSW worker file:** served in dev and emitted only in mock builds by MSW's own Vite plugin (`msw/vite`, worker-only mode), so there is no `public/mockServiceWorker.js` to exclude. The intent of `architecture.md` → Mock Google mode is met (the real build has no worker, checked by AC 11). Suggest updating that sentence in `architecture.md`.
- **Mock build output:** `dist-mock/` (git-ignored), so it never overwrites the real `dist/` that `check:no-mock` inspects.
- **AC 12 amended:** MSW 3's worker always keeps one Cache API entry (`msw:active-clients:*`) holding browser-tab ids. The E2E test allows only that entry, in mock mode, and checks that it holds no token or inventory data. The real build has no MSW.
- **`VITE_GOOGLE_MODE`** is resolved in `vite.config.mts` and injected as a literal (`define`), so the real build drops the mock branch in `main.tsx`.
- **`vitest-axe` 0.1** registers its types on the old `Vi` namespace and its `extend-expect` entry is empty under Vitest 5. The matcher is registered in `src/test/setup.ts`, and the types in `src/test/vitest-axe.d.ts`. Colour contrast is off in jsdom (`src/test/axe.ts`) and checked by Playwright axe instead.
- **npm 11** skipped esbuild's install script (allow-list). Builds work without it.

## Definition of done
- [x] Code complete
- [x] Tests updated or added
- [x] Docs updated if user-visible (README: prerequisites, `npm run dev | test | e2e`, mock mode, `?seed=` and `?mockScenario=`)
