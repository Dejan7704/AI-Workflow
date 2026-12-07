# Story validation: S-000 — Project scaffold, test harness and mock Google mode

- Story file: docs/stories/S-000-project-scaffold.md
- Validated: 2026-12-07
- Verdict: **Pass with actions**

## Findings

### Blockers
- None. Every AC can be tested, and the ACs together give one outcome: a runnable project that later stories can build and test on without Google.

### Should-fix
1. **The `check:no-mock` gate (AC 11) can pass when it should fail.** The real build is minified, so an identifier like `fakeTokenClient` is renamed and does not appear in `dist/`, even if the mock code was bundled. The check would then pass with mock code inside. This is the only automated guard that keeps the fake sign-in out of the real build, so it needs a marker that minification keeps: for example, a string constant such as `"__MOCK_GOOGLE_MODE__"` exported from each `google/mock/*` module. The check should look for that marker and for the `mockServiceWorker.js` file name. The deliberate negative run must use a **minified** mock build.
2. **The mock scenarios (AC 10) aren't defined well enough to test.**
   - `consent-denied` is a failure of the fake token client, not an MSW response, so it can't be covered "through `server.use(…)`".
   - `drive-5xx` doesn't say whether it fails on every call or only the next *n* calls. S-002 AC 4 (retry, then stop after 5) and AC 5 (manual retry succeeds) need a failure that later clears.
   - `conflict` doesn't say what changes. Presumably the `fields=version` call returns a version higher than the last read or write.
   - `drive-401` doesn't say whether the token renewal clears it. S-002 AC 6 needs it to clear.

   Add a small table to the story or to `architecture.md` → Mock Google mode with one row per scenario: what fails, which endpoint, the status code, how long it lasts, and how it is triggered in tests (`server.use` or fake-client option).
3. **AC 2 lets the test pass either way ("warns or fails"), and the version range doesn't match AC 1.** On its own, npm only *warns* about `engines`, so the AC always passes. `">24.0"` also excludes Node 24.0.0, but AC 1 says "Node 24 or later". Pick one rule: `"node": ">=24"` plus `engine-strict=true` in a committed `.npmrc`, so that `npm install` **fails** on Node 23. Also fix the wording in `architecture.md` (`> 24.0` → `>= 24`) so the two files agree.
4. **Nothing checks that TypeScript is strict.** AC 3 looks for "TypeScript strict" in `package.json`, but strict mode is set in `tsconfig.json`, and Vite strips types without checking them. Add to the ACs: `tsconfig.json` has `"strict": true`, and `npm run typecheck` (`tsc --noEmit`) passes and runs in CI (AC 14).
5. **Dependencies on stories that don't exist yet.** The out-of-scope list points to **S-002a/b/c**, but only `S-002-drive-persistence.md` exists. The split is only proposed in `S-002-drive-persistence-sizing.md`. Either create the split story files, or reference "S-002 (split proposed)" until they exist.
6. **AC 14 doesn't name the CI system.** The repo has no CI yet, and `architecture.md` doesn't name a provider either. Name it (e.g. GitHub Actions, `.github/workflows/ci.yml`), and add WebKit's system dependencies (`npx playwright install --with-deps`) to the steps. Without them, the WebKit job fails on a fresh Linux runner.

### Nice-to-have
1. **AC 6:** S-000 has no sign-in code, so say what makes the userinfo call. For example: "a Vitest test using the shared handlers, and a Playwright `page.evaluate(fetch …)` against the mock build". This proves the browser worker is running.
2. **AC 8:** also say that the mock Drive returns **401 when the request has no bearer token or the wrong one**. Otherwise a missing `Authorization` header in S-002 would go unnoticed in mock mode.
3. **AC 12** says "either mode", but Playwright runs only the mock build, and the real build can't sign in until S-014. Change it to "mock build". Real mode is covered by S-014 AC 4.
4. **AC 12:** the MSW service worker registration stays in the browser after the page closes. It isn't one of the storage types listed in NFR-001, but say so explicitly, so that no tester reports it as a breach.
5. **Size:** 14 ACs across four areas (scaffold, test harness, mock mode, CI). Run `check-story-size` next. A natural split is **S-000a** scaffold + harness + CI (AC 1–5, 12–14) and **S-000b** mock Google mode (AC 6–11). S-003 needs only S-000a, so it could start sooner.
6. **AC 3:** the dev dependencies will also include `@vitejs/plugin-react`, `babel-plugin-react-compiler`, `jsdom` and Tailwind's Vite plugin. Say that build plugins needed by the pinned stack are allowed, so that AC 3 is not read as forbidding them.

## Suggested edits (concrete)
- **AC 2** → "Given Node 23 or earlier, when `npm install` is run, then it **fails** because `package.json` has `"engines": { "node": ">=24" }` and `.npmrc` has `engine-strict=true`."
- **AC 3** → append: "`tsconfig.json` has `"strict": true`; `npm run typecheck` (`tsc --noEmit`) passes. Build plugins needed by the pinned stack (`@vitejs/plugin-react`, the React Compiler Babel plugin, the Tailwind Vite plugin, `jsdom`) are allowed as dev dependencies."
- **AC 10** → "…then the fake token client or the MSW handlers return that failure, as defined in `architecture.md` → Mock Google mode → Scenarios. A Vitest test covers each scenario: `server.use(…)` for the HTTP scenarios, and the fake token client's failure option for `consent-denied`." Then add the scenario table (see should-fix 2) to `architecture.md`.
- **AC 11** → "…When a build contains the mock marker string `__MOCK_GOOGLE_MODE__` or the file `mockServiceWorker.js`, it fails with a non-zero exit code. This is proved by a test that runs the check on a minified mock build."
- **AC 12** → "Given the mock build served by `vite preview`, when the app runs…"
- **AC 14** → "Given a pull request, when CI (GitHub Actions, `.github/workflows/ci.yml`) runs on Node 24, then it runs `npm run typecheck`, `npm test`, `npm run e2e` (Chromium + WebKit, browsers installed with `--with-deps`), `vite build` and `check:no-mock`, and fails if any of them fails."
- **Out of scope** → "S-002a/b/c" → "S-002 (split into a/b/c proposed in `S-002-drive-persistence-sizing.md`)", until the split files exist.
- `architecture.md` → Tech stack, Node row: `> 24.0` → `>= 24` (to match).

## PRD alignment
- FRs: none directly. This is an enabler, which the story says correctly. It supports FR-015, FR-016 and FR-019 through mock endpoints.
- NFRs: NFR-001 (no browser storage: AC 12), NFR-003 (no third-party dependencies: AC 3; the CSP stays in S-001 AC 7), NFR-009 (Chromium + WebKit: AC 5, AC 14). It supports AC-R6 (axe harness: AC 4–5).
- Out-of-PRD: mock Google mode has no FR. This is justified by `architecture.md` TD-6 (D-1/D-2 deferred to S-014) and doesn't change user-facing scope. Accepted.
- Dependencies: none on other stories (first in the order). It unblocks S-001 and S-003. No cycles.
- Gaps: none against the PRD. The open items are architecture-level: the scenario table and the CI provider.
- NFR touchpoints: security (the no-mock gate is the key control; see should-fix 1), a11y (axe baseline in AC 4–5), performance (not applicable).

## Next
Run **`check-story-size`** on S-000. The scope is wide (should-fix 5 and nice-to-have 5).
