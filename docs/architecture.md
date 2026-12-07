# Architecture

> **`implement-story`** and **`check-story-size`** treat this file as the **technical** contract (not product wishes; those belong in the PRD).

- **Product:** Service Migration Tracker. See [prd.md](prd.md) (Draft v2) and [prd-validation.md](prd-validation.md).
- **Last updated:** 2026-12-07

## System overview

- **Purpose:** A personal, single-user web app that tracks about 100 private services that must be moved off a work phone number and work email before they are shut off at 2026-12-31 24:00. It holds an inventory of services, each with a status, a migration checklist and a Done gate, and saves everything to one JSON file in the owner's own Google Drive. It **never stores passwords** (PRD FR-017).
- **Primary users / runtime:** One user (the owner), in a browser on a laptop and on an iPhone (Safari). Static single-page app (SPA). **No backend.** Node.js is used only for tooling, build and tests.

```
 Browser (SPA, static files)
 ┌───────────────────────────────────────────────┐
 │  UI (React)  ──►  Inventory store (memory)    │
 │                      │            ▲            │
 │                      ▼            │            │
 │               Save queue ──► Drive client ─────┼──► Google Drive API v3 (one JSON file)
 │  Auth (GIS token client, token in memory) ─────┼──► Google Identity Services (sign-in)
 └───────────────────────────────────────────────┘
```

## Tech stack (pinned)

| Layer | Choice | Notes |
|--------|--------|--------|
| **Runtime (app)** | **React 19.2** | Client components only. No SSR. |
| **Language** | **TypeScript** (strict) | `strict: true`. No `any` in `src/domain/`. |
| **Build / dev server** | **Vite 7.3.x** | Dev server on `http://localhost:5173` (fixed: `server.strictPort: true`, because the port is registered as a Google OAuth origin). |
| **Node.js** | **> 24.0** | Local dev, CI and Vitest use Node 24+ (`engines` in `package.json`). |
| **Styling** | **Tailwind CSS** (latest stable) | Utility-first. Mobile-first layouts (360 px and up, NFR-008). |
| **Compiler** | **React Compiler** | Enabled for the app build; follow the rules of React. |
| **State** | React context + `useReducer` | No extra state library. One inventory reducer; pure functions in `src/domain/`. |
| **Unit / component tests** | **Vitest** (latest stable) + React Testing Library + `@testing-library/user-event` | See [testing-guide.md](testing-guide.md). |
| **HTTP mocking** | **MSW** | Mocks Google Drive and userinfo endpoints in Vitest, in Playwright and in the browser in **mock Google mode**. Bundled only in mock builds, never in the real build. |
| **Accessibility checks** | **`vitest-axe`** (component level), **`@axe-core/playwright`** (page level) | Needed for PRD AC-R6. |
| **End-to-end tests** | **Playwright** (Chromium + WebKit) | Needed for PRD AC-R2 (no password in network, storage or page) and AC-R8 (two devices). WebKit stands in for Safari. |

No other runtime dependencies without updating this file. In particular: **no Google API client library** (`gapi`). Drive is called with plain `fetch`.

## Repository layout

```
src/
  main.tsx, App.tsx          entry and top-level layout
  domain/                    pure TypeScript, no React, no I/O
    service.ts               Service type, enums, defaults, factory
    inventory.ts             reducer + actions (add/edit/delete/status/checklist…)
    doneGate.ts              FR-011 rules (canMarkDone, blockingItems, autoRevert)
    sortFilter.ts            FR-013 sort, filter, search
    deadline.ts              FR-024 final day, FR-014 working-day count
    schema.ts                Drive JSON shape, version, parse + validate
  google/                    the only code that talks to Google
    auth.ts                  GIS token client wrapper, token in memory
    drive.ts                 find / create / read / write / getVersion
    config.ts                reads VITE_GOOGLE_MODE / VITE_GOOGLE_CLIENT_ID, fixed scopes
    mock/                    mock Google mode only (see "Mock Google mode"); never in the real build
      fakeTokenClient.ts     stands in for google.accounts.oauth2 (token client + revoke)
      handlers.ts            MSW handlers for userinfo + Drive, in-memory file store
      browser.ts             starts the MSW browser worker
  state/                     React glue
    InventoryProvider.tsx    context + reducer + load on sign-in
    saveQueue.ts             debounced auto-save, retry, conflict check
  features/                  UI by feature
    auth/  inventory/  service-form/  summary/  settings/
    import/                  (later, once the import stories are unblocked)
  ui/                        shared components (Button, Dialog, Checkbox…)
  test/                      setup.ts, fixtures/ (Vitest reuses google/mock/handlers.ts)
e2e/                         Playwright specs + fixtures
docs/                        product and technical docs
```

- Tests are **colocated**: `src/**/*.test.ts(x)`. Playwright specs live in `e2e/`.
- Dependency direction: `features → state → domain`, `state → google`. `domain/` imports nothing from the other folders. Only `google/` calls Google endpoints.

## Key boundaries

### Core domains / modules
| Module | Owns | PRD |
|--------|------|-----|
| `domain/service` | Service model and defaults | FR-002, FR-009, FR-010, FR-018 |
| `domain/doneGate` | Done gate and automatic revert to In progress | FR-011 |
| `domain/sortFilter` | Sort, filter, search | FR-013, FR-018 |
| `domain/deadline` | Final day, cutoff, working days left, summary state | FR-014, FR-024 |
| `google/auth` | Sign-in, sign-out, access token | FR-015 |
| `google/drive` + `state/saveQueue` | Load, create, auto-save, retry, conflict check | FR-016, FR-019 |
| `features/import` | vCard and paste parsing, mapping, password stripping | FR-004–FR-007, FR-020–FR-023 (**blocked** until PRD OQ-9 is settled) |

### External integrations
| System | How | Endpoint(s) |
|--------|-----|-------------|
| **Google Identity Services** (sign-in) | Script `https://accounts.google.com/gsi/client`, using the **token client** (`google.accounts.oauth2.initTokenClient`). Opens a Google pop-up and returns an access token (valid for about 1 hour). No refresh token, no client secret, no authorization-code flow. | `accounts.google.com` |
| **Google userinfo** | `GET` with the access token, to show which account is signed in. | `https://www.googleapis.com/oauth2/v3/userinfo` |
| **Google Drive API v3** | Plain `fetch` with `Authorization: Bearer <token>`. | `https://www.googleapis.com/drive/v3/…`, `https://www.googleapis.com/upload/drive/v3/…` |

**Scopes (fixed, nothing else):** `https://www.googleapis.com/auth/drive.file openid email profile`. `drive.file` lets the app see **only files it created itself**, not the rest of the owner's Drive (NFR-002).

**Token lifetime:** when a call returns 401, or the token is within 2 minutes of expiry, the app calls `requestAccessToken({ prompt: '' })`. Google usually renews silently. If it needs the owner, the pop-up shows. Unsaved edits stay in memory meanwhile (S-002 AC 6).

### Environment contract
| Variable | Meaning | Secret? |
|----------|---------|---------|
| `VITE_GOOGLE_MODE` | `mock` or `real`. Defaults to `mock` in `vite` dev and in `vite build --mode mock`, and to `real` in the production build (`vite build`). | No. |
| `VITE_GOOGLE_CLIENT_ID` | OAuth 2.0 Web client ID (`…apps.googleusercontent.com`). Needed only when `VITE_GOOGLE_MODE=real`. | **No.** It is public by design and ends up in the built JavaScript. |

- Kept in `.env.local` (already git-ignored). A committed `.env.example` lists both variables (`VITE_GOOGLE_MODE=mock`, client ID empty).
- There is **no client secret** and no API key. If a story seems to need one, stop and update this file first.

### Mock Google mode
Lets every story through S-013 be built, run and demoed with **no Google Cloud project and no registered origin** (PRD D-1/D-2 deferred to S-014).
- **Same code path, different edges.** `google/auth.ts` and `google/drive.ts` are the real implementations in both modes. In mock mode only two things are swapped:
  - the GIS script is not loaded; `google/mock/fakeTokenClient.ts` provides the same `initTokenClient` / `requestAccessToken` / `revoke` surface and returns a fake token for `owner@example.test` at once (no pop-up);
  - userinfo and Drive URLs are answered by **MSW in the browser** (`google/mock/handlers.ts`), the same handlers Vitest and Playwright use. The Drive "file" lives in page memory, so it **resets on reload**. Nothing goes in browser storage (NFR-001 still holds). Start with fixture data via `?seed=<fixture-name>`.
- **Scenarios** for manual checks of error paths: `?mockScenario=consent-denied | userinfo-fails | drive-5xx | drive-401 | conflict`. Tests set the same scenarios through MSW `server.use(…)`.
- **Visible marker:** in mock mode the header shows a "Mock mode — not saved to Google" badge next to "Signed in as …", so mock data is never mistaken for real data.
- **Never in the real build.** The mock is loaded only through `if (import.meta.env.VITE_GOOGLE_MODE === 'mock') await import('./mock/…')`, which Vite removes from the real build. `public/mockServiceWorker.js` is excluded from it as well. A CI check fails if the real `dist/` contains `mockServiceWorker` or `fakeTokenClient`.
- **CSP:** identical in both modes. The MSW worker is same-origin (`'self'`).
- **Playwright** runs against `vite build --mode mock` + `vite preview`, so the CSP and the production bundling are still tested without Google.
- Real Google is verified once, in **S-014**, before the app holds real data.

### Data stores
- **One file:** `service-migration-tracker.json` in the root of the owner's **My Drive**, created by the app (PRD A-5, FR-016). MIME type `application/json`.
- **Find:** `GET drive/v3/files?q=name='service-migration-tracker.json' and trashed=false&fields=files(id,version,modifiedTime)`. With `drive.file`, only files this app created are returned. If there are several, use the most recently modified one and show a warning.
- **Create:** `POST upload/drive/v3/files?uploadType=multipart` (metadata + empty inventory).
- **Read:** `GET drive/v3/files/{id}?alt=media`.
- **Write:** `PATCH upload/drive/v3/files/{id}?uploadType=media` (whole file, every save).
- **Conflict check (FR-019):** before each write, `GET drive/v3/files/{id}?fields=version`. If `version` differs from the last one this device loaded or wrote, do **not** write; raise a conflict. A small race window remains; accepted for one user (PRD validation, nice-to-have 3).
- **No browser storage.** Nothing goes in `localStorage`, `sessionStorage`, IndexedDB, cookies or the Cache API: no token, no inventory (NFR-001).

**File shape (`schemaVersion: 1`):**
```json
{
  "schemaVersion": 1,
  "updatedAt": "2026-12-07T10:15:00.000Z",
  "settings": {
    "finalDayOverride": null
  },
  "services": [
    {
      "id": "uuid",
      "name": "Example Bank",
      "category": "Bank & payments",
      "username": "me@example.com",
      "tiedTo": "Work phone",
      "accountSettingsUrl": "https://example.com/settings",
      "critical": true,
      "status": "In progress",
      "checklist": { "loginEmail": "Private", "loginPhone": "Work", "twoFactor": "Unknown", "recovery": "N/A" },
      "passwordInGpm": false,
      "passwordRemovedFromContacts": false,
      "importSource": "Manual",
      "createdAt": "…",
      "updatedAt": "…"
    }
  ]
}
```
- `schema.ts` validates on load. Unknown fields are dropped; a file with a higher `schemaVersion` than the app knows is opened **read-only** with a warning.
- There is no `password` field anywhere, and a field named like one (`password`, `pw`, `pass`, `lösen*`) is dropped on load and never written.
- Later fields (e.g. work contacts for FR-020) are added with a `schemaVersion` bump and a migration in `schema.ts`.

### Auto-save (FR-016)
- Every change marks the store dirty. The save queue waits **1 s** after the last change (debounce), then writes. Only one write runs at a time; changes made during a write trigger one more write afterwards.
- Indicator states: `Saved` / `Saving…` / `Save failed — retry` / `Changed on another device` (FR-019).
- Retry on network errors, HTTP 429 and 5xx: back-off **2 s, 4 s, 8 s, 16 s, 30 s**, then stop and wait for the owner's "retry". HTTP 401 → renew token, then retry. Other 4xx → stop, show the error. *(Confirmed in story validation 2026-12-07; PRD FR-016 v3.)*
- `beforeunload` prompt while dirty or failed (desktop browsers). On iOS Safari the visible indicator is the safeguard (PRD validation should-fix 6).

## Non-functional expectations

- **Security / auth:**
  - Google OAuth in the browser via the GIS token client. Access token held in a module variable in `google/auth.ts` only; never in React state that is persisted, never in storage, never logged.
  - Sign-out: revoke the token (`google.accounts.oauth2.revoke`), clear the store, return to the sign-in screen.
  - No passwords in the model, the UI, the Drive file, network calls, logs or storage (FR-017). Import code (later) keeps only the mapped name and username parts; everything else is dropped in memory.
  - **Content-Security-Policy**, set in the production build (`<meta http-equiv>` injected at build time, or a hosting header):
    ```
    default-src 'self';
    script-src 'self' https://accounts.google.com/gsi/client;
    style-src 'self' https://accounts.google.com/gsi/style;
    connect-src 'self' https://www.googleapis.com https://accounts.google.com/gsi/;
    frame-src https://accounts.google.com/gsi/;
    img-src 'self' data: https://*.googleusercontent.com;
    object-src 'none'; base-uri 'self'; form-action 'self'
    ```
    The Vite **dev** server needs inline scripts for hot reload, so the CSP is enforced only in `vite build` / `vite preview` output. Playwright runs against `vite preview` so the CSP is tested (S-001 AC 7).
  - No analytics, trackers or other third-party scripts (NFR-003).
  - External links (`accountSettingsUrl`) open with `rel="noopener noreferrer"`.
- **Performance:** with 300 services, first list render < 1 s and filter/search update < 100 ms (NFR-005). The list is plain DOM up to 300 rows; add virtualisation only if a test shows it is needed. The import feature is lazy-loaded (`import()`), so it doesn't slow down the main view.
- **Accessibility:** **WCAG 2.2** AA. Status, checklist states and the Critical flag are shown with text or an accessible name, never colour alone. All controls keyboard-operable. Automated checks with `vitest-axe` and `@axe-core/playwright` must report no serious or critical violations (AC-R6).
- **Observability:** none beyond the browser console in development. No remote logging. Never log service names, usernames, raw note text or tokens. In production builds, `console.debug`/`console.log` are stripped.

## Hosting

- **MVP:** `http://localhost:5173` only (PRD OQ-8 default).
- **Later:** any static HTTPS host. Its origin must be added to the OAuth client's *Authorized JavaScript origins*, and the CSP set as a response header if the host allows it.

## Constraints for implementers

- Use **React 19** patterns (e.g. ref as prop where applicable); do not target legacy React 17 APIs for new code.
- **Vite** is the source of truth for resolve aliases, `define`, and plugins—keep Vitest in sync via `mergeConfig` (see testing guide).
- **Tailwind:** prefer component composition over one-off arbitrary values unless documented.
- **React Compiler:** avoid patterns the compiler cannot optimize safely; run the compiler lint plugin in CI when configured.
- Business rules (Done gate, sort/filter, deadline maths, schema validation) live in `src/domain/` as pure functions with unit tests. UI components call them; they don't re-implement them.
- Only `src/google/` may reference Google URLs, `window.google` or the access token.
- Dates: all "today" logic goes through one injectable clock (`domain/deadline.ts`) so tests can mock the date (AC-R9). Local time zone of the device.
- **Do not change without PRD/architecture update:** public routes, env contract, OAuth scopes, CSP, Drive file name or shape (`schemaVersion`), major dependency major-version jumps.

## Open technical decisions

| # | Decision | Default until decided |
|---|----------|----------------------|
| TD-1 | Retry policy for failed saves | As in *Auto-save* above. Confirm in S-002 validation. |
| TD-2 | Import parsing design (vCard, note layout, password stripping) | **Blocked** on PRD OQ-9. Will get its own section here. |
| TD-3 | Production host | `localhost` only (OQ-8). |
| TD-6 | When to connect real Google (D-1/D-2) | Mock Google mode until **S-014**. S-014 must be done before the app holds real data. |
| TD-4 | List virtualisation | Not used unless NFR-005 fails in a test. |
| TD-5 | Warn on a work-domain Google account (OQ-7) | Not built; email shown in header only. |
