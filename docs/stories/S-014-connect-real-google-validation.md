# Story validation: S-014 — Connect to real Google

- Story file: docs/stories/S-014-connect-real-google.md
- Validated: 2026-12-07
- Verdict: **Block** (one decision is needed to unblock it, see Blocker 1)

## Findings

### Blockers
1. **The iPhone ACs can't be run with the OAuth client set up as AC 1 requires.** AC 1 says the *only* authorised origin is `http://localhost:5173`. AC 4 and AC 7 need iPhone Safari, and `localhost` doesn't work from the phone (the story's own Notes say so). The Notes offer three options, but only two of them work:
   - **LAN origin** (`http://192.168.x.x:5173`): won't work. Google accepts plain `http://` origins only for `localhost`, and doesn't accept raw IP addresses.
   - **HTTPS tunnel**: works only with a **fixed** host name, because the origin is registered once in the Cloud console.
   - **Early static host**: works, but conflicts with the out-of-scope line "a hosted origin is a later chore" (PRD OQ-8, `architecture.md` TD-3).

   Until this is decided, AC 1 and AC 4/7 contradict each other, and the iPhone part can't be tested. **Fix:** decide the second origin now (tunnel with a fixed HTTPS host, or a static host). Then list it in AC 1, `architecture.md` → Hosting and TD-3, and the out-of-scope section.

### Should-fix
1. **Which server runs the smoke test is not stated, so AC 3's CSP check checks nothing.** The CSP is enforced only in the production build (`vite preview`), not in `npm run dev` (`architecture.md` → Security / auth). By default, `vite preview` runs on port **4173**, which isn't a registered origin. State that the smoke test uses `vite build` + `vite preview` with `preview.port: 5173` and `preview.strictPort: true`, or register both ports. If a tunnel is used, Vite also needs the tunnel host in `server.allowedHosts` / `preview.allowedHosts`.
2. **Missing dependencies.** AC 5–7 need a way to add and edit a service, so S-004 (manual add/edit) is needed. A service must also be visible after the reload, so S-003 (list) is needed. In real mode, `?seed=` isn't available. The `vite build` + `check:no-mock` steps come from S-000. Change the dependencies to **S-000, S-001, S-002 (a/b/c), S-003, S-004, S-013**.
3. **S-002a/b/c don't exist as files.** Only `S-002-drive-persistence.md` exists. The split is only proposed in its sizing file. AC 5 and AC 6 cite "S-002a/b" and "S-002c", and the sizing file cites "S-002c AC 6", which is really S-002 AC 6 today. Create the split files, or cite S-002 AC numbers (AC 1–2, 8 for AC 5; AC 6 for AC 6).
4. **AC 4 mixes sign-out and revoke.** By design, sign-out calls `google.accounts.oauth2.revoke` (`architecture.md` → Security / auth), so there is no separate "revoke" step. Make it one checkable outcome: "after sign-out, the app is no longer listed at myaccount.google.com → Third-party connections (allow a few minutes)".
5. **AC 9 is a process rule, not an app behaviour, and it's unclear when the README warning is added.** Rewrite it as checkable end states: test data removed, README warning removed, test record signed off. Add the README warning in an earlier step of this story (e.g. AC 2), so that it is there from the moment real mode can be configured.

### Nice-to-have
1. **AC 1:** add "User type: **External**". A private Gmail account can't use *Internal*, and the console asks for this choice first.
2. **AC 6:** record *which* path happened (silent renewal or the "Sign in again" prompt) in the test record. On iOS Safari, a pop-up that wasn't started by a tap is likely blocked, so the prompt path is expected there. This helps check S-002 AC 6's design.
3. **AC 6:** a reload loses the in-memory token, so "older than the token lifetime" means the **same tab**, left open for more than 60 minutes. Say so.
4. **AC 7:** say that both devices load the file *before* either one edits. Otherwise the first device to load already has the newer version, and no conflict appears.
5. **AC 2:** the client ID isn't secret (`architecture.md` → Environment contract), so the `git grep` rule is about keeping the repo clean, not about security. That's fine, but a one-line reason would stop a reviewer from treating a leaked ID as an incident.
6. **R-7:** besides checking the account by eye, add to AC 4 that the email shown is **not** on the employer's domain, and record that in the test record.

## Suggested edits (concrete)
- **AC 1** → "…There is an OAuth 2.0 **Web** client whose authorised JavaScript origins are exactly `http://localhost:5173` and `<chosen HTTPS origin for iPhone testing>`. The consent screen is **External**, in **Testing** mode…"
- **AC 2** → append: "The README states '**Do not enter real data** until S-014 is complete'."
- **AC 3** → "Given `VITE_GOOGLE_MODE=real`, when the production build is served with `vite preview` on port 5173 (and on the iPhone origin), then the GIS script loads from `accounts.google.com`, the browser console shows no CSP violations, and the mock-mode badge is **not** shown."
- **AC 4** → "…the header shows that account's email, labelled 'Signed in as …', and it is not a work-domain address. After sign-out, the app is no longer listed under the account's third-party connections (checked within 10 minutes)."
- **AC 6** → "Given the app has stayed open in the same tab for more than 60 minutes after sign-in, when an edit is made, then it is saved, and no edit is lost. The test record notes whether the token was renewed silently or through the 'Sign in again' prompt (S-002 AC 6)."
- **AC 7** → "Given the app has loaded the same file on the laptop and on the iPhone, when each device then makes an edit and the second device saves after the first, then…"
- **AC 9** → "Given AC 8 has passed in full, when the story is closed, then the test service or test file is removed from Drive, the README's 'Do not enter real data' warning is removed, and `S-014-connect-real-google-test.md` records the sign-off date."
- **Notes / dependencies** → "Depends on S-000, S-001, S-002 (a/b/c), S-003, S-004 and S-013." Replace the three-option origin bullet with the chosen origin.
- **Out of scope** → if a static host is chosen, remove "a hosted origin is a later chore", and update `architecture.md` → Hosting and TD-3.

## PRD alignment
- FRs: verifies FR-015 (AC 4), FR-016 (AC 5–6) and FR-019 (AC 7) against real Google.
- NFRs: NFR-002 and NFR-010 (AC 1), NFR-003 (AC 3), NFR-009 (AC 4: Chrome, Safari, iOS Safari). R-6 (Notes, AC 6), R-7 (AC 4).
- Release ACs: AC-R5 (AC 5), AC-R8 (AC 7, real devices; S-013 AC 5 covers it with mocks).
- Dependencies: D-1 (AC 1–2). D-2 is only partly covered: `localhost` is in scope, a hosted origin is not, and the iPhone origin is undecided (Blocker 1).
- Wishes: W-007.
- Gaps: none against the PRD's FRs. The open gap is D-2/OQ-8 for the iPhone.
- NFR touchpoints: security (scopes, CSP, no committed IDs: covered), privacy (real data is held back until the smoke test passes: good), a11y (no new UI, not applicable), performance (not applicable).

## Next
Decide the iPhone test origin (Blocker 1), apply the edits above, then run **`validate-story`** on S-014 again. After that, run **`check-story-size`**.
