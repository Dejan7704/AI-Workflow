# AI Workflow Workshop

Materials for the **AI Workflow** workshop by [CodeCubicle.ch](https://codecubicle.ch) and [ProAgile.se](https://proagile.se).

This repository is a **portable SDLC playbook**: reusable **skills** (markdown workflows) that guide an AI assistant from early discovery through implementation and verification. The same skill definitions work across **Cursor**, **OpenAI Codex CLI**, **Claude Code**, **Google Gemini CLI**, and **Replit Agent**—each tool loads shared project instructions and, where supported, discovers individual skills on disk.

Canonical skill definitions live under **`skills/<skill-name>/SKILL.md`**. [AGENTS.md](AGENTS.md) is the shared index: phase order, default file paths, operating rules, and links to every skill.

## What is in the repo

| Item | Description |
|------|-------------|
| [AGENTS.md](AGENTS.md) | Root instructions for coding agents: artifact locations, SDLC order, and pointers to each skill. **OpenAI Codex** loads this automatically in the repo (plus optional global guidance under `~/.codex/AGENTS.md`). |
| [CLAUDE.md](CLAUDE.md) | **Claude Code** entry point; pulls in shared content via `@AGENTS.md` so project rules stay in one place. |
| [GEMINI.md](GEMINI.md) | **Gemini CLI** entry point; includes `@AGENTS.md`. You can also add `AGENTS.md` to `context.fileName` in Gemini settings for tools that only read that filename. |
| [replit.md](replit.md) | **Replit Agent** entry point; points at [AGENTS.md](AGENTS.md) and the `.agents/skills/` mirror Replit discovers automatically. |
| [docs/architecture.md](docs/architecture.md) | **Technical contract** for implementers: pinned stack (**React 19.2**, **Vite 7.3.x**, **Vitest** latest, **Tailwind CSS** latest, **React Compiler**, **Node.js > 24** for app/CI/tests), repo layout, NFRs, and boundaries. **`implement-story`** and **`check-story-size`** rely on it. |
| [docs/testing-guide.md](docs/testing-guide.md) | How to run and write tests for that stack (Vitest + Vite `mergeConfig`, RTL, React Compiler–safe assertions, Tailwind-friendly checks). **`test-story`** must read this **before** any test work. It also states that formal **test plans** use a **test-to-feature matrix**, and story **`-test.md`** reports should mirror **TC ↔ feature ↔ AC** when a plan exists. |
| `skills/<name>/SKILL.md` | Source-of-truth instructions per workflow (wishlist → PRD → stories → test planning → code → tests). Edit here first. |
| `.cursor/skills/` | Mirror for **Cursor** skill discovery (`/<skill-name>` or `@`). |
| `.claude/skills/` | Mirror for **Claude Code** skill discovery. |
| `.agents/skills/` | Mirror for **OpenAI Codex** (`$<skill-name>` or `/skills`) and **Replit Agent** (`/<skill-name>` or the skill picker) discovery. |
| [scripts/sync-skills.js](scripts/sync-skills.js) | Cross-platform Node script: copies `skills/` into `.cursor/skills`, `.claude/skills`, and `.agents/skills`. Run after skill changes, before commit. Requires Node.js **16.7+** (script only; the **application** toolchain in [docs/architecture.md](docs/architecture.md) expects **Node > 24**). |

### Test-to-feature traceability

Planning and execution stay aligned when:

1. **`create-testplan`** (one story per file) copies the story’s **summary** and **acceptance criteria**, derives **feature bullets (F1, F2, …)**, and fills a **required matrix**: each test case **TC-*** maps to a **feature id** and an **AC number**. Detail sections under test types may only reference **TC-ids** from that matrix—no orphan tests.
2. **`test-story`** maps results back: in **`docs/stories/<slug>-test.md`**, coverage tables include **AC #**, **feature (F#)**, optional **plan TC-id**, and evidence (test file / name). If **`docs/test-plans/<slug>.md`** exists for the story, use its matrix as the checklist.

See the skills **`create-testplan`** and **`test-story`** for full rules and templates.

### Generated and maintained docs (typical paths)

Skills write or update these unless your team standardizes different locations:

| Area | Typical path |
|------|----------------|
| Wishes | `docs/wishlist.md` |
| Product requirements | `docs/prd.md` |
| PRD review | `docs/prd-validation.md` |
| Backlog items | `docs/stories/*.md` |
| Story reviews / sizing / test reports | `docs/stories/<slug>-validation.md`, `-sizing.md`, `-test.md` |
| QA strategy (per story, matrix **TC ↔ feature ↔ AC**) | `docs/test-plans/<slug>.md` |

## SDLC phases (skills)

Use the sequence below for an end-to-end run, or open a single skill when that is all you need.

| Step | Skill | What it does |
|------|--------|----------------|
| 1 | `create-wishlist` | Interactive capture of stakeholder wishes → structured `docs/wishlist.md`. |
| 2 | `create-prd` | Builds a traceable PRD with quality gates → `docs/prd.md`. |
| 3 | `validate-prd` | Structured PRD review → `docs/prd-validation.md` (verdict and fixes). |
| 4 | `create-story` | Splits work into one markdown file per story under `docs/stories/`. |
| 5 | `validate-story` | Reviews a single story for clarity and testability. |
| 6 | `check-story-size` | Decides if a story should be split and suggests execution order. |
| 7 | `create-testplan` | **One story at a time:** writes `docs/test-plans/<slug>.md` with **mandatory test-to-feature traceability**—features **F***, acceptance criteria, and a **TC-*** matrix (regression, UAT, integration, **contract testing**, etc.). Every planned test links to **feature + AC**; wider release scope only if explicitly requested. |
| 8 | `implement-story` | Implements one story in code, following **`docs/architecture.md`**. |
| 9 | `test-story` | Reads **`docs/testing-guide.md`** first; runs or adds tests; writes **`docs/stories/<slug>-test.md`** with **AC / feature / TC-id** coverage aligned to the story (and to **`docs/test-plans/`** when present). |

## How to use the skills

### Cursor

- **Instructions:** [AGENTS.md](AGENTS.md)
- **Skills path:** `.cursor/skills/<skill-name>/SKILL.md`
- **Invoke:** `/<skill-name>` (e.g. `/create-prd`) or attach with **`@`**
- Docs: [Cursor Skills](https://cursor.com/docs/context/skills)

### OpenAI Codex (CLI / IDE)

- **Instructions:** [AGENTS.md](AGENTS.md) (loaded automatically; optional global file at `~/.codex/AGENTS.md`)
- **Skills path:** `.agents/skills/<skill-name>/SKILL.md` (repo mirror from `skills/`)
- **Invoke:** `$<skill-name>` (e.g. `$create-prd`), **`/skills`** to pick one, or describe the task so Codex can match on the skill `description`
- Personal skills (any repo): `~/.agents/skills/`
- Docs: [Build skills](https://developers.openai.com/codex/skills/), [AGENTS.md](https://developers.openai.com/codex/guides/agents-md/)

### Claude Code

- **Instructions:** [CLAUDE.md](CLAUDE.md) (includes `@AGENTS.md`)
- **Skills path:** `.claude/skills/<skill-name>/SKILL.md`
- Docs: [Claude Code memory](https://code.claude.com/docs/en/memory)

### Google Gemini CLI

- **Instructions:** [GEMINI.md](GEMINI.md) (includes `@AGENTS.md`)
- Skills are not auto-discovered the same way; point Gemini at [AGENTS.md](AGENTS.md) / the relevant `skills/<name>/SKILL.md` when needed
- Docs: [GEMINI.md context files](https://google-gemini.github.io/gemini-cli/docs/cli/gemini-md.html)

### Replit Agent

- **Instructions:** [replit.md](replit.md) (points at [AGENTS.md](AGENTS.md); Replit loads `replit.md` automatically)
- **Skills path:** `.agents/skills/<skill-name>/SKILL.md` (same mirror as Codex; Agent Skills open standard)
- **Invoke:** `/<skill-name>` (e.g. `/create-prd`), the skill picker, or describe the task so Agent can match on the skill `description`
- Docs: [Agent Skills](https://docs.replit.com/features/agent/skills), [replit.md](https://docs.replit.com/features/project-setup/replit-dot-md)

## Maintaining the skill files

1. Edit **`skills/<skill-name>/SKILL.md`** (source of truth).
2. From the repository root: **`node scripts/sync-skills.js`** — refreshes `.cursor/skills`, `.claude/skills`, and `.agents/skills`.
3. Commit **`skills/`** together with all three mirrors so clones stay consistent across Cursor, Claude Code, Codex, and Replit.

## Example app: Service Migration Tracker

The workshop's example product ([PRD](docs/prd.md), [architecture](docs/architecture.md), [stories](docs/stories/)) lives in `src/` and `e2e/`.

> **Do not enter real data yet.** Until story S-014 has connected and checked real Google, the app runs in **mock Google mode**: sign-in is fake and the Drive file lives in page memory only (gone on reload).

**Prerequisites:** Node.js **> 24.0** (`npm install` refuses older versions via `.npmrc` `engine-strict`).

| Command | What it does |
|---------|--------------|
| `npm install` | Install dependencies. Then `npx playwright install chromium webkit` once for E2E. |
| `npm run dev` | Dev server on **http://localhost:5173** (fixed port; fails if taken). Mock Google mode by default. |
| `npm test` | Vitest unit and component tests (jsdom, MSW, `vitest-axe`). |
| `npm run e2e` | Builds the mock app (`vite build --mode mock` → `dist-mock/`), serves it with `vite preview` on port 4173 and runs Playwright in Chromium and WebKit. |
| `npm run build` | Real production build (`VITE_GOOGLE_MODE=real`) → `dist/`. |
| `npm run check:no-mock` | Fails if `dist/` contains mock Google code (`mockServiceWorker`, `fakeTokenClient`). |
| `npm run typecheck` | TypeScript strict check. |
| `npm run ci` | All of the above, in CI order. |

**Mock Google mode** (see `docs/architecture.md` → Mock Google mode):
- Settings live in `.env.local` (copy from [.env.example](.env.example)). `VITE_GOOGLE_MODE=mock` is the default for dev and tests.
- **Sign in** with the "Sign in with Google" button: no Google pop-up appears, and you are signed in at once as `owner@example.test`. The header shows a "Mock mode — not saved to Google" badge. `?mockScenario=consent-denied` shows the sign-in error instead.
- `?seed=<fixture>` starts the in-memory Drive file with a fixture from `src/test/fixtures/` (`empty`, `sample`), e.g. http://localhost:5173/?seed=sample. An unknown name shows an error.
- `?mockScenario=<name>` forces a failure: `consent-denied`, `userinfo-fails`, `drive-5xx`, `drive-401`, `conflict`.

---

*(c) by CodeCubicle.ch & ProAgile.se, 2026 — AI Workflow workshop*
