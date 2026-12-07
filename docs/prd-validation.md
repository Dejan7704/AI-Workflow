# PRD validation

- PRD path: docs/prd.md (Draft v2)
- Also read: docs/wishlist.md, docs/architecture.md, docs/testing-guide.md
- Validated: 2026-12-07
- Verdict: **Block** (import only: FR-004, FR-005, FR-006, FR-022, FR-023). The rest of the PRD is at **Pass with actions** level, and stories for it can go ahead.

## Summary scores
| Dimension | Status | Notes |
|-----------|--------|-------|
| Completeness | Green | All sections are present: goals, non-goals, scope, 24 FRs, 11 NFRs, release ACs, risks, open questions and glossary. |
| Consistency | **Red** | The source layout in the wishlist (W-002: name as a heading, with username and password as bullets below it) contradicts PRD A-2 and the FR-023 defaults (one line per entry with a separator). The FR totals are wrong. FR-005 contradicts NFR-004. |
| Testability | Amber | The Must FRs have measurable wording. Gaps: FR-014 doesn't say what is shown between an earlier final day and the cutoff. FR-005's heuristic depends on parsing that happens later. S-5 can't be measured as worded. |
| Traceability | Green | Every active FR traces to a wish, and every wish is covered. FR-019 and FR-021 are marked New with a justification. The wishlist follow-up is noted (§11). |
| Feasibility | Amber | `architecture.md` leaves data stores and auth blank (the PRD notes this gap). NFR-006's "leave page?" prompt does not work reliably on iOS Safari (NFR-009). For AC-R2 and AC-R6, the testing guide has no E2E or a11y tool. |
| Security & privacy | Amber | Generally strong (no-password model, `drive.file`, token kept in memory, CSP). But: the masking format leaks the first two characters of each password, real-person notes are read for the pre-tick heuristic, and with the wishlist's layout the default parse turns password lines into service names. |

## Findings

### Blockers (must fix before story breakdown of the import FRs)

1. **The source layout contradicts the import design, and as written passwords leak.**
   - `wishlist.md` W-002 notes: *"the service name is a heading, with the username and password as bullets below it. Not every entry follows this layout."*
   - PRD A-2 and OQ-9's default: *"one line per entry … consistent separator"*. FR-023(a) defaults to *one entry per line*.
   - With the wishlist layout and the default settings, each bullet line becomes its own one-part "entry". Part 1 is mapped to **name**, and FR-023(e) masks only the *username* of irregular entries. So a line like `• hunter2` would be imported as a **service named `hunter2`**. That breaks FR-006, FR-017 and AC-R2, all of them Must.
   - The "blank-line-separated blocks" mode doesn't help either. It assumes blank lines between services, and it maps parts by position, with no way to tell the username bullet from the password bullet.
   - The AC-R2 fixture (*name – username – password* on one line) does not test this layout.
   - **Fix:** settle OQ-9 *now* with the made-up sample (D-5). Then make FR-023 handle a **heading + bullets** mode: a non-bullet line starts an entry, bullet markers (`-`, `•`, `*`, `–`) are stripped, and the bullets are mapped by position or by a label such as `user:` or `pw:`. Make it the default if the sample confirms the layout. Add to FR-023(e) that an irregular entry's **name** must also be confirmed before import, or shown masked. Extend AC-R2 with a fixture in the heading + bullets layout, including one malformed entry.

### Should-fix

1. **Wrong FR totals (§6).** The PRD says "15 Must, 6 Should, 2 Could, 1 Dropped". The table has **15 Must, 7 Should** (007, 014, 018, 019, 021, 022, 024), **1 Could** (020) and 1 Dropped.
2. **FR-005 contradicts NFR-004 and journey step J-1.4.** To pre-tick contacts with "10 or more entries", the app must read every contact's `NOTE`, real people included. NFR-004 says unselected contacts are "not read beyond their display name". The heuristic also depends on the FR-023 entry mode, which is chosen *after* the contacts are selected. **Fix:** base the heuristic on the number of non-empty `NOTE` lines. Reword NFR-004 to say that other fields are parsed only transiently, and are never shown, saved or logged.
3. **Partial password display (FR-006).** The mask `ab••••` shows the first two characters of each password. That cuts guessing effort, and it goes against "never shown unmasked". **Fix:** mask fully, e.g. `••••` with a character count at most, or show "(hidden part 3)".
4. **FR-023(b) would drop real services.** It ignores lines that are "only a letter", so a service actually named **X** (formerly Twitter) would be thrown away as a heading. **Fix:** ignore only single-letter lines that appear in alphabetical order, or list the ignored lines in the preview so the owner can restore them.
5. **FR-014 has no state between an earlier final day and the cutoff.** If the owner sets the final day to 30 Dec (FR-024), nothing says what 31 Dec shows: "0 working days left", "Final day passed" or something else. Add that state and a matching case to AC-R9.
6. **NFR-006 doesn't work on iOS.** iOS Safari does not reliably show the `beforeunload` "leave page?" prompt, and NFR-009 includes iOS Safari. **Fix:** on iOS, depend on the visible unsaved/retry state from FR-016, and keep the prompt for desktop only.
7. **Tooling for AC-R2 and AC-R6 isn't defined.** AC-R2 checks network requests, browser storage and the rendered page. AC-R6 needs automated a11y checks. `testing-guide.md` covers only Vitest and RTL, with no E2E and no axe. Add the chosen tools (e.g. `vitest-axe` or Playwright + `@axe-core/playwright`) to the architecture and testing guide, or narrow the ACs to what Vitest + MSW can observe.
8. **`architecture.md` is still a template.** Purpose, domains, data stores and auth are blank. The PRD notes this gap, but `implement-story` treats architecture as the contract. Fill it in (Google Identity Services token client, Drive v3 with `drive.file`, a single JSON file, no backend, CSP) before implementation starts.

### Nice-to-have

1. **S-5 is ambiguous.** "Time from first deploy to first usable import ≤ 3 days after PRD sign-off" mixes two start points. Suggested wording: "MVP usable ≤ 3 days after PRD sign-off."
2. **Paste import hardening (FR-022).** Set `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"` and `spellcheck="false"` on the text area, so passwords aren't learned by the keyboard or sent to spell-check services.
3. **FR-019 mechanism.** Drive v3 has no dependable conditional write (If-Match), so the check reads `version` or `modifiedTime` first and then writes, which leaves a small race. Say that this is acceptable for a single user.
4. **FR-016 retry policy.** Name the policy: back-off, how many attempts, and when the token expired.
5. **NFR-001 wording.** "No inventory data in browser storage *after sign-out*" suggests storage is allowed during a session. If it is not, say so.
6. **FR-024 validation.** The earlier final day must be ≤ 2026-12-31 and should not be in the past. State that "local time" means the device's time zone.
7. **Wishlist drift.** W-002 and W-003 are already flagged as out of date in §11. Also fold the layout answer into W-002 once OQ-9 is settled.

## Suggested edits
- **A-2 / OQ-9:** replace the default with the wishlist's layout (heading + bullets, with variations), or record why it doesn't apply.
- **FR-023:** add a mode `(a3) heading + bullets`: lines not starting with a bullet start a new entry, and bullet lines are parts with the marker stripped. Optionally detect labels (`user`, `username`, `login`, `pw`, `password`, `lösen`) to map parts, and **always drop** any part labelled as a password, whatever its position.
- **FR-023(e):** "…an irregular entry's name and username are masked in the preview until the owner confirms each."
- **FR-006:** change `ab••••` to fully masked `••••••`.
- **FR-005:** "pre-ticked if its `NOTE` has 10 or more non-empty lines".
- **NFR-004:** "…fields of unselected contacts other than the display name may be parsed in memory but are never displayed, saved or logged."
- **FR-014 / AC-R9:** add the state for when the final day has passed but the cutoff hasn't (e.g. "Final day passed — cutoff tonight 24:00"), plus a mocked-date case.
- **§6 totals:** "24 IDs: 15 Must, 7 Should, 1 Could, 1 Dropped."
- **NFR-006:** "…on browsers that support it (desktop). On iOS Safari, the unsaved state from FR-016 is the safeguard."

## Questions for authors
1. **(Blocks import.)** Please share 3–5 made-up Notes entries in the real format (OQ-9). Is the heading + bullets layout from the wishlist the common case? Are the bullets labelled (e.g. `User:` / `Password:`) or only ordered?
2. Are there services whose real name is a single letter or a letter range (e.g. "X")?
3. Is 31 Dec a working day for you (OQ-10)? If not, should the app default to 30 Dec?
4. Is it OK that the app keeps nothing in browser storage, so you must sign in again after every reload, including on the phone?
5. Which tool should run AC-R2 and AC-R6 checks: Vitest + MSW only, or add Playwright?
