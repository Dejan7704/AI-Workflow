# PRD — Service Migration Tracker

- **Status:** Draft v3
- **Last updated:** 2026-12-07
- **Source:** [wishlist.md](wishlist.md) (W-001 … W-008)
- **Technical context:** [architecture.md](architecture.md) (browser SPA: React 19.2, Vite 7.3, Tailwind; no backend defined)

### Change log
| Version | Date | Change |
|---------|------|--------|
| v1 | 2026-12-07 | First draft. |
| v2 | 2026-12-07 | Owner answered OQ-1, OQ-3 and OQ-6. **Import reworked:** services live as text lines inside the *notes* of 5 placeholder iPhone contacts (FR-004, FR-005, FR-006 revised; FR-022 and FR-023 added; FR-008 dropped). **`Cancel instead` becomes `Not moved`**, which stays in the list with a visible label (FR-009). **Deadline split** into a *final working day* and a *hard cutoff* (FR-014, FR-024). |
| v3 | 2026-12-07 | Owner decisions from story validation: FR-011 adds a load-time safeguard (Done with a Work/Unknown item reverts to In progress). FR-014 adds the "final day passed" state and weekend counting; AC-R9 extended. FR-018 requires "saved in GPM" before "removed from contact notes". FR-024 allows a past or weekend final day (past with a warning). FR-016 names the retry policy and forbids overwriting an unparseable file. |

---

## 1. Overview

### Problem
The owner has about 100 private services and subscriptions tied to a **work phone number** and/or **work email**. Both are shut off at **midnight at the end of 2026-12-31**. If a service still sends login, 2FA or recovery codes to a work contact after that, the owner may be locked out for good.

Today the only list of these services is in the owner's **iPhone address book**. It is not one contact per service. Instead there are **5 placeholder contacts**, each holding a long, alphabetical list of services in its **Notes** field (e.g. A–E in the first, F–J in the second, and so on). Each entry includes the service name, username and **password in plain text**.

### Target users
One person: the owner, who is also the only user. Single-user, personal tool.

### Success definition
| # | Metric | Target |
|---|--------|--------|
| S-1 | Services in the inventory with status **Done** or **Not moved** | 100% by the **final day** (last working day on or before 2026-12-31; in 2026 that is **Thu 2026-12-31**) |
| S-2 | Critical services that are resolved | 100% by the final day, and ideally well before |
| S-3 | Services marked Done while any login/2FA/recovery contact is still a work contact | **0** (enforced by FR-011) |
| S-4 | Passwords stored, sent or displayed by the app | **0** |
| S-5 | Time from first deploy to first usable import | ≤ **3 days** after PRD sign-off (MVP = all Must FRs) |

---

## 2. Goals and non-goals

### Goals
- G-1: One inventory of every service to move, built mostly from the notes in the 5 placeholder contacts.
- G-2: Track each service's migration status and show progress against the final day and the cutoff.
- G-3: Make it impossible to mark a service Done while it still relies on a work contact for login, 2FA or recovery.
- G-4: Handle critical services first.
- G-5: Never store passwords; keep app data in the owner's private Google Drive.

### Non-goals
- NG-1: A password manager or vault. Passwords go to Google Password Manager, outside this app (W-007, W-008).
- NG-2: Changing contact details on third-party services automatically. The owner does each change by hand on each service.
- NG-3: Multi-user use, sharing or collaboration.
- NG-4: Finding services by scanning the work mailbox (parking lot).
- NG-5: A backend server or database run by the app.
- NG-6: Importing from Android or Google Contacts CSV. The owner uses an iPhone.

---

## 3. Personas / actors

| Actor | Description |
|-------|-------------|
| **Owner** | Sole user. Has an iPhone. Uses the app on a laptop and on the phone while working through services. Comfortable with technology. Wants speed and safety over polish. |
| **Google (Identity + Drive)** | External system. Signs the owner in and stores the app's data file. |
| **iPhone address book** | External data source. 5 placeholder contacts whose Notes hold the service list. |

---

## 4. Scope

### In scope (this release)
- Importing services from the Notes of the placeholder contacts, either as a vCard file or as pasted text, with passwords stripped.
- Adding, editing and deleting services by hand.
- Per-service status (including **Not moved**), a Critical flag and a migration checklist (login email, login phone, 2FA, recovery).
- The Done gate (blocks Done while any work contact remains).
- Sorting, filtering and search; progress summary with days left to the final day and time left to the cutoff.
- Google sign-in, with data saved to the owner's Google Drive.
- Per-service checkboxes for moving the password to Google Password Manager.

### Out of scope
- Storing, displaying or syncing passwords in any form.
- Integrations with third-party services (bank, insurance and others).
- Native mobile apps (a responsive web app is enough).
- Android and Google Contacts CSV import (NG-6).

### Won't (this release)
- Mailbox scanning to discover services (NG-4).
- Reminders and push or email notifications.
- Free-text notes per service *(parking lot, not confirmed; see OQ-5)*. The fixed "not moved" label (FR-009) is not free text.
- A flag for "needs a phone call or branch visit" *(parking lot, not confirmed; see OQ-5)*.
- Offline editing with later sync.
- Export to CSV or PDF.
- Writing changes back to the iPhone contacts.

---

## 5. User journeys

### J-1 — First-time setup and import
1. Owner opens the app and signs in with their **private** Google account → FR-015.
2. The app creates or loads the data file in Drive → FR-016.
3. On the iPhone, the owner selects the 5 placeholder contacts and shares them as one `.vcf` file. The owner opens that file in the app → FR-004. *Alternative:* copy a contact's Notes text and paste it into the app → FR-022.
4. If the file contains more than those 5 contacts, the owner ticks only the placeholder contacts. Real people are never read beyond their name → FR-005.
5. The app splits the notes into **entries**. In a mapping step, the owner sets which part of each entry is the **name** and which is the **username**. Every other part, including the password, is masked → FR-023, FR-006.
6. Owner checks the preview (name + username per entry), unticks any entries that are not services, and confirms. One service per entry is created with status *Not started*. No password is kept → FR-005, FR-006, FR-017, FR-009.
7. The app tells the owner to delete the `.vcf` file and, once all passwords are in Google Password Manager, to clear the placeholder contacts' notes → FR-021.

### J-2 — Triage
1. Owner filters by *Tied to: work phone* and marks banks, BankID, insurance and similar services as **Critical** → FR-013, FR-012.
2. Owner sets *Tied to* and the category, and adds the account-settings link where known → FR-002, FR-003.
3. Owner sets services they will drop to **Not moved**. These stay in the list, labelled "Service cancelled / not moved to private" → FR-009.
4. Owner adds services that are missing from the notes → FR-003.

### J-3 — Migrate one service
1. Owner sorts with Critical first and opens the top *Not started* service → FR-013.
2. Owner sets status to *In progress* → FR-009.
3. On the service's site, the owner changes the login email/phone, 2FA and recovery to private contacts, and ticks each checklist item as **Private** (or **N/A**) → FR-010.
4. Owner saves the password in Google Password Manager, removes it from the placeholder contact's notes, and ticks both checkboxes → FR-018.
5. Owner sets status to **Done**. The app allows this only if every checklist item is Private or N/A → FR-011.
6. The progress summary updates → FR-014. The change is saved to Drive → FR-016.

---

## 6. Functional requirements

Priority: **Must** = MVP, needed for the first usable version. **Should** = expected before the final day. **Could** = only if time allows. **Dropped** = kept only so the ID is not reused.

| ID | Requirement | Priority | Rationale | Traces to |
|----|-------------|----------|-----------|-----------|
| **FR-001** | The app shows the **inventory** as a list. Each row shows at least: name, category, username, *Tied to*, Critical flag, status. | Must | One view of everything to move. | W-001 |
| **FR-002** | Each **service** has these fields: `name` (required, text), `category` (one of: Bank & payments, Government & ID, Insurance, Telecom & utilities, Shopping, Streaming & media, Social, Travel, Health, Work-adjacent, Other; default Other) *(assumption)*, `username` (text, optional), `tiedTo` (Work phone / Work email / Both / Unknown; default Unknown), `accountSettingsUrl` (optional; must be a valid `https://` or `http://` URL if set), `critical` (boolean), `status` (FR-009), `checklist` (FR-010), `passwordInGpm` and `passwordRemovedFromContacts` (FR-018), `importSource` (the placeholder contact's name, e.g. "Services A–E", or "Pasted" or "Manual"). The model has **no password field**. | Must | Fields named in W-001; checklist needed for W-006. The source shows the owner which contact's notes to clean up (FR-018). | W-001, W-006, W-007, W-008 |
| **FR-003** | The owner can **add**, **edit** and **delete** a service by hand. Delete asks for confirmation. | Must | Some services are not in the notes. | W-001 |
| **FR-004** | *(Revised v2)* The owner can open an **iPhone vCard file** (`.vcf`, versions 3.0 and 4.0, many contacts in one file) using a file picker. The file is parsed **entirely in the browser** and never uploaded anywhere. Only each contact's **display name** (`FN`, or `ORG` if empty) and **`NOTE`** field are read. vCard escaping (`\n`, `\,`, `\;`) and folded lines are decoded correctly. | Must | The services are stored in contact Notes (OQ-1 answer). Sharing several contacts from iPhone Contacts produces one `.vcf` file. | W-002 |
| **FR-005** | *(Revised v2)* **Contact selection.** After the file is opened, the app lists every contact **by display name only**, with a checkbox. A contact is pre-ticked only if its `NOTE` has **10 or more entries** *(assumption: this picks out the placeholder contacts)*. Only ticked contacts' notes go on to entry parsing (FR-023). Unticked contacts are thrown away. Cancelling at any step creates nothing. | Must | The export may include real people. Their data must not be processed. | W-002 |
| **FR-006** | *(Revised v2)* **Password stripping on import.** From each entry, only the parts mapped to *name* and *username* (FR-023) are kept. Every other part (password, notes, anything else) is thrown away in memory. It is **never** saved to Drive, sent over the network, logged or shown unmasked. In the mapping step, parts that are not mapped are shown **masked** (e.g. `ab••••`). In the final preview, the username is masked for any entry flagged as irregular (FR-023e) until the owner reveals it. | Must | W-002 requires that passwords are never stored, sent or displayed. Passwords sit on the same lines as the names and usernames, so a strict whitelist of parts is needed. | W-002, W-007 |
| **FR-007** | **Re-import de-duplication.** On import, an entry whose name and username (both compared case-insensitively, after trimming spaces) match an existing service is skipped. The preview shows it as "already in inventory". | Should | Lets the owner import the 5 contacts one at a time, or import again after edits, without creating duplicates. | W-002 |
| **FR-008** | ~~Import from Google Contacts CSV.~~ **Dropped (v2):** the owner uses an iPhone (NG-6). | Dropped | — | W-002 |
| **FR-009** | *(Revised v2)* Each service has a **status**: `Not started` (default) / `In progress` / `Done` / `Not moved`. The owner can change it from any value to any other value, except that entering `Done` is gated by FR-011. A `Not moved` service **stays in the inventory** and shows the label **"Service cancelled / not moved to private"** in the list and the detail view. It is excluded from the Done gate. | Must | Core progress tracking. Owner wants dropped services kept, with a clear note (OQ-3 answer). | W-003 |
| **FR-010** | **Migration checklist** per service, with four items: *Login email*, *Login phone*, *2FA method*, *Recovery contact*. Each item has one state: `Unknown` (default) / `Work` / `Private` / `N/A`. | Must | Records whether 2FA and recovery still rely on work contacts. | W-006 |
| **FR-011** | **Done gate.** Setting status to `Done` is **rejected** unless all four checklist items are `Private` or `N/A`. When rejected, the app names the items that are blocking. If a checklist item on a `Done` service is later changed to `Work` or `Unknown`, the status automatically goes back to `In progress` and the owner is told. *(v3)* The same applies on load: a `Done` service whose file data has any item `Work` or `Unknown` is shown as `In progress`, the owner is told, and the change is saved with the next normal save. | Must | W-006: never lose access through work 2FA. W-003: Done depends on W-006. | W-003, W-006 |
| **FR-012** | The owner can set or clear a **Critical** flag on any service by hand. | Must | Handle the most important services first. Manual flag is the default (W-005 note). | W-005 |
| **FR-013** | **Sort, filter and search.** Sort: Critical first (default), then name. Also sortable by status. Filters, which can be combined: status (multi-select, including `Not moved`), Critical only, *Tied to*, category, import source. Free-text search on name and username. | Must | Critical-first handling. Finding a service among about 100. | W-005, W-001 |
| **FR-014** | *(Revised v2)* **Progress summary**, always visible: "*R* of *N* resolved", where *resolved* = `Done` + `Not moved`; the count per status; the number of **unresolved Critical** services; **working days left** until the **final day** (FR-024), counting today and the final day; and the **cutoff** shown as a date ("Work phone/email off after 31 Dec 24:00"). On the final day it shows "Final day today". After the cutoff it shows "Cutoff passed". *(v3)* Working days are Mon–Fri from today (even if today is a weekend) up to and including the final day. If the final day has passed but the cutoff hasn't, it shows "Final day passed — *N* days to cutoff" (calendar days, counting today and 31 Dec), and on 31 Dec "Final day passed — cutoff tonight 24:00". | Should | At-a-glance status against the real deadline (OQ-6 answer). | W-004, W-005 |
| **FR-015** | **Google sign-in** with the owner's Google account, using OAuth in the browser. The app asks only for the `drive.file` scope (plus basic profile/email to show which account is signed in). After sign-in, the app shows which account is signed in. Signing out clears all inventory data from memory. | Must | Data must live in the owner's Google account. | W-007 |
| **FR-016** | **Persistence in Google Drive.** The inventory is stored as one JSON file, `service-migration-tracker.json`, in the owner's Drive (visible, in My Drive root) *(assumption)*. On sign-in, the app loads it, or creates it if it is missing. Every change is **saved automatically** within 2 s. A save indicator shows *Saving… / Saved / Save failed — retry*. A failed save is retried and is never silently dropped. *(v3)* Retry policy: on a network error, HTTP 429 or 5xx, retry after 2, 4, 8, 16 and 30 s, then stop and wait for a manual retry; on HTTP 401, renew the token (asking the owner to sign in again if needed), then retry; on any other 4xx, stop and show the error. A file that cannot be parsed is never overwritten. | Must | Data in a store the owner controls. No backend (NG-5). | W-007 |
| **FR-017** | **No passwords anywhere.** No UI, data model, Drive file, network request, log or browser storage holds a password. The service form has no password input. *(See FR-006 for the import side.)* | Must | Explicit owner constraint. | W-007 |
| **FR-018** | Each service has two checkboxes: **"Password saved in Google Password Manager"** and **"Password removed from contact notes"**. The list can be filtered on either one. Combined with the import-source filter (FR-013), this shows when a placeholder contact's notes can be cleared completely. *(v3)* Order is enforced: "removed from contact notes" can be ticked only after "saved in Google Password Manager" is ticked, so a password is never removed before it is saved. | Should | Tracks the password clean-up that goes with the move. | W-008 |
| **FR-019** | **Overwrite protection.** Before saving, the app checks whether the Drive file has changed since it was last loaded (e.g. edited from another device). If it has, the app does not overwrite. Instead it tells the owner and offers to reload. | Should | **New** (justification): the owner will use both laptop and phone (J-3). Without this check, one device's save could silently erase the other's changes, which breaks G-2. | W-007 *(New)* |
| **FR-020** | **Settings: work contacts.** The owner can enter their work email address and work phone number. On import, a service whose username matches one of them gets *Tied to* set to that contact (otherwise Unknown). | Could | Speeds up triage of about 100 imported services. | W-001, W-006 |
| **FR-021** | *(Revised v2)* **Post-import reminder.** After a successful import, the app shows a message that the owner must dismiss. It says: (a) delete the `.vcf` file (or clear the clipboard after pasting); (b) once every service from a placeholder contact has its password in Google Password Manager, clear or delete that contact's notes. | Should | **New** (justification): the export file and the contact notes are the largest password exposures. | W-007, W-008 *(New)* |
| **FR-022** | *(New v2)* **Paste import.** As an alternative to FR-004, the owner can paste the Notes text of **one** placeholder contact into a text area and give it a source name (e.g. "Services A–E"). The pasted text goes through the same parsing, masking and stripping as file import (FR-023, FR-006). The text area is cleared as soon as the import is confirmed or cancelled, and is never saved. | Should | Copying Notes on an iPhone may be quicker than producing a `.vcf` file. It also lets the owner import one contact at a time. | W-002 |
| **FR-023** | *(New v2)* **Entry parsing and mapping.** For each selected Notes text: (a) **Entry mode:** *one entry per line* (default) or *entries separated by blank lines* (each line of the block is one part); (b) **lines to ignore:** empty lines, and lines that are only a letter or a letter range (e.g. `A`, `A–E`, `F-J`) used as alphabet headings; (c) **part separator** (line mode): auto-detected from ` - `, ` – `, `,`, `;`, `/`, `:`, `|`, tab, or two or more spaces. The owner can override it; (d) **mapping:** the owner picks which part position is *name* (default 1st) and which is *username* (default 2nd). The mapping is shown using one sample entry, with all unmapped parts masked; (e) **irregular entries:** any entry with a different number of parts from the most common count is flagged "check". Its username is masked in the preview and imported only if the owner ticks "username is correct"; otherwise it is imported with the name only. | Must | Turns the free-text notes into services without ever keeping the password part. The exact format still needs confirming (OQ-9). | W-002, W-007 |
| **FR-024** | *(New v2)* **Final day and cutoff.** The **cutoff** is fixed at 2026-12-31 24:00 local time. The **final day** is the last weekday (Mon–Fri) on or before 2026-12-31, which is **Thu 2026-12-31** this year. Public holidays are not considered *(assumption)*. In Settings, the owner can set an earlier final day (e.g. after holidays are taken into account). *(v3)* Any date on or before 2026-12-31 is allowed, weekends included; a date before today is allowed with a warning. "Local time" means the device's time zone. The cutoff cannot be changed. | Should | The owner wants the last working day as the practical final day; the cutoff is when phone and email actually stop (OQ-6 answer). | W-004 |

**Totals:** 24 IDs: 15 Must, 6 Should, 2 Could, 1 Dropped.

---

## 7. Non-functional requirements

| ID | Area | Requirement |
|----|------|-------------|
| NFR-001 | **Security: secrets** | No passwords are handled beyond in-memory parsing during import (FR-006, FR-017, FR-023). The OAuth access token is kept **in memory only**, never in `localStorage` or `sessionStorage`. No inventory data is kept in browser storage after sign-out. Raw note text is dropped from memory (state cleared) once import ends. |
| NFR-002 | **Security: least privilege** | The only Google scope is `drive.file`, so the app can reach only files it created. No other APIs are used. |
| NFR-003 | **Security: third parties** | No analytics, trackers or third-party scripts except Google Identity Services and the Google Drive API. A Content-Security-Policy limits script and connect sources to the app's own origin and the needed Google domains. |
| NFR-004 | **Privacy** | Inventory data (service names, usernames, work email/phone) is PII. It is stored only in the owner's Drive. Contacts files and pasted text are never uploaded (FR-004, FR-022). Contacts that are not selected are not read beyond their display name, and are not saved. |
| NFR-005 | **Performance** | With 300 services: the list renders in under 1 s after data loads, and filter or search updates in under 100 ms. Parsing a 2 MB `.vcf` file takes under 2 s on a mid-range phone. |
| NFR-006 | **Reliability** | No silent data loss: every edit is either saved to Drive or shown as unsaved, with retry (FR-016). If the user tries to close the tab with unsaved changes, the browser's "leave page?" prompt appears. |
| NFR-007 | **Accessibility** | WCAG 2.2 AA, as set in the architecture. Status (including the Not moved label) and checklist states are never shown by colour alone. Everything works with a keyboard. |
| NFR-008 | **Responsiveness** | Usable at 360 px width and up (iPhone Safari), because the owner will often change settings on the same phone *(assumption)*. |
| NFR-009 | **Browser support** | The latest Chrome and Safari (desktop and iOS). |
| NFR-010 | **Compliance** | N/A. Personal, single-user tool processing only the owner's own data. No GDPR controller obligations toward third parties. The Google OAuth app can stay in **Testing** mode with the owner as the only test user, so Google verification is not needed. |
| NFR-011 | **Observability** | N/A beyond the browser console in development. No remote logging (this would conflict with NFR-003 and NFR-004). Parser errors must never log raw entry text. |

---

## 8. Acceptance criteria (release level)

**MVP (first usable version: all Must FRs)** is done when:
1. AC-R1: The owner can sign in with Google, open a `.vcf` file of their 5 placeholder contacts, map name and username, and see one service per entry, each with the correct name and username, and the matching import source.
2. AC-R2: The test suite includes a fixture `.vcf` with placeholder contacts whose `NOTE` holds entries in the form *name – username – password*, plus one real-person contact with a phone number. After import, **no password string** and **no part of the real person's contact apart from the name** appears in the Drive JSON, the network requests, the rendered page (unmasked) or browser storage.
3. AC-R3: A service with any checklist item set to `Work` or `Unknown` cannot be set to `Done`. The blocking items are named.
4. AC-R4: Critical services sort first by default, and filtering by status (including `Not moved`) and Critical works. `Not moved` services stay visible, with the label.
5. AC-R5: After a page reload and signing in again, all edits made before the reload are present (loaded from Drive).
6. AC-R6: Automated accessibility checks pass with no serious or critical violations on the list, the service form and the import steps.

**Full release (by the final day)** additionally:
7. AC-R7: All Should FRs are implemented and meet their acceptance wording.
8. AC-R8: Editing on two devices at once never silently loses an edit (FR-019).
9. AC-R9: With the date mocked to 2026-12-28, 2026-12-31 and 2027-01-01, the summary shows "4 working days left", "Final day today" and "Cutoff passed". With the final day set to 2026-12-23 and the date mocked to 2026-12-28 and 2026-12-31, it shows "Final day passed — 4 days to cutoff" and "Final day passed — cutoff tonight 24:00" *(v3)*.

---

## 9. Dependencies & assumptions

### Dependencies
- D-1: A **Google Cloud project** with an OAuth 2.0 Web client ID, the Drive API enabled, and the consent screen in Testing mode with the owner's private account as a test user.
- D-2: **Static hosting** over HTTPS on a fixed origin, which must be registered as an authorised JavaScript origin. `localhost` is enough for development.
- D-3: **Google Identity Services** and the **Drive REST API v3** from the browser.
- D-4: The owner can share the 5 placeholder contacts from iPhone Contacts as a `.vcf` file, or copy their Notes text.
- D-5: An **anonymised sample** of 3–5 note lines in the real format, needed to build parser fixtures (OQ-9).

### Assumptions (labelled defaults; confirm or override)
- A-1: ~~Platform unknown.~~ **Confirmed v2:** iPhone. Services are stored as entries in the Notes of 5 placeholder contacts.
- A-2: *(Revised v2)* Each entry is one line holding the name, username and password, separated by a consistent separator. Alphabet headings may appear (OQ-9).
- A-3: The category list in FR-002 is enough. "Other" covers the rest.
- A-4: **Confirmed v2:** `Not moved` counts as resolved and stays in the list with the label "Service cancelled / not moved to private".
- A-5: One visible JSON file in My Drive root, rather than the hidden `appDataFolder`, so the owner can see and back it up (OQ-4).
- A-6: The Critical flag is set by hand only. No suggestions based on category (W-005 default).
- A-7: *(Revised v2)* The cutoff is fixed at 2026-12-31 24:00. The final day is calculated as Mon–Fri only, ignoring public holidays, and can be moved earlier in Settings (FR-024).
- A-8: *(New v2)* A contact whose notes hold 10 or more entries is a placeholder contact (pre-selection heuristic in FR-005). The owner can change the selection.

### Feasibility notes vs. [architecture.md](architecture.md)
- The architecture describes a browser SPA with no backend and leaves *Data stores* and *Security / auth* blank. This PRD fills them with **Google Drive (`drive.file`)** and **Google OAuth in the browser**. `architecture.md` should be updated to match. This is not a conflict, only a gap.
- vCard and note parsing are pure client-side text processing, so no new dependency is needed.
- No conflicts found that reduce user-facing scope.

---

## 10. Risks & mitigations

| # | Risk | Impact | Mitigation |
|---|------|--------|------------|
| R-1 | A password leaks through import. Passwords sit **on the same line** as the name and username, so a wrong mapping or an irregular line could put a password into the name or username. | High | Keep only the mapped parts (FR-006, FR-023). Mask unmapped parts in the preview. Irregular entries have their username masked and must be confirmed (FR-023e). Automated leak test (AC-R2). Never log raw text (NFR-011). |
| R-2 | A service is marked Done while 2FA or recovery still goes to the work phone, and the owner is locked out after the cutoff. | High | Hard Done gate (FR-011). Automatic rollback if the checklist regresses. "Unresolved Critical" count and working days left to the final day (FR-014, FR-024). |
| R-3 | Passwords stay exposed in the `.vcf` file, the clipboard or the placeholder contacts' notes, which sync through iCloud. | High | Reminder after import (FR-021). Checkboxes per service plus the import-source filter show when a contact can be cleared (FR-018). Moving passwords to Google Password Manager is the long-term fix (W-008). |
| R-4 | The note format is inconsistent (mixed separators, entries split over several lines, comments), so parsing gives wrong results. | High | Both entry modes and a separator override (FR-023). Irregular-entry flagging. Manual edit afterwards (FR-003). Real-format sample before implementation (OQ-9, D-5). |
| R-5 | The schedule slips: the MVP is not usable within days, and that leaves too little time for about 100 services. | Medium | MVP is limited to Must FRs. Paste import, de-duplication and progress can follow. Manual add (FR-003) is a fallback if parsing fails. |
| R-6 | Google OAuth setup trouble (unverified-app warning, wrong origin, expired token). | Medium | Testing mode with the owner as test user (NFR-010). Document the setup steps. Prompt to sign in again when the token expires, without losing unsaved edits (FR-016, NFR-006). |
| R-7 | The owner signs in with the **work** Google account by mistake, so the data ends up with the employer. | Medium | Show the signed-in account clearly (FR-015). Possible domain warning (OQ-7). |

---

## 11. Traceability

### FR → Wish
| FR | W-001 | W-002 | W-003 | W-004 | W-005 | W-006 | W-007 | W-008 |
|----|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| FR-001 | ● | | | | | | | |
| FR-002 | ● | | | | | ● | ● | ● |
| FR-003 | ● | | | | | | | |
| FR-004 | | ● | | | | | | |
| FR-005 | | ● | | | | | | |
| FR-006 | | ● | | | | | ● | |
| FR-007 | | ● | | | | | | |
| FR-008 *(Dropped)* | | ● | | | | | | |
| FR-009 | | | ● | | | | | |
| FR-010 | | | | | | ● | | |
| FR-011 | | | ● | | | ● | | |
| FR-012 | | | | | ● | | | |
| FR-013 | ● | | | | ● | | | |
| FR-014 | | | | ● | ● | | | |
| FR-015 | | | | | | | ● | |
| FR-016 | | | | | | | ● | |
| FR-017 | | | | | | | ● | |
| FR-018 | | | | | | | | ● |
| FR-019 | | | | | | | ○ New | |
| FR-020 | ● | | | | | ● | | |
| FR-021 | | | | | | | ○ New | ○ |
| FR-022 | | ● | | | | | | |
| FR-023 | | ● | | | | | ● | |
| FR-024 | | | | ● | | | | |

### Wish → FR coverage
| Wish | Priority | Covered by |
|------|----------|-----------|
| W-001 | Must | FR-001, FR-002, FR-003, FR-013, FR-020 |
| W-002 | Must | FR-004, FR-005, FR-006, FR-007, FR-022, FR-023 |
| W-003 | Must | FR-009, FR-011 |
| W-004 | Should | FR-014, FR-024 |
| W-005 | Must | FR-012, FR-013, FR-014 |
| W-006 | Must | FR-002, FR-010, FR-011, FR-020 |
| W-007 | Must | FR-006, FR-015, FR-016, FR-017, FR-019, FR-021, FR-023 |
| W-008 | Should | FR-002, FR-018, FR-021 |

Every wish is covered. No active FR lacks a source.

> **Wishlist follow-up:** the notes on W-002 (Android/CSV, one contact per service) and W-003 ("Cancel instead") are out of date after v2. Update [wishlist.md](wishlist.md) the next time `create-wishlist` runs.

---

## 12. Glossary

| Term | Meaning |
|------|---------|
| **Service** | One account or subscription to migrate (one inventory entry). |
| **Inventory** | The full set of services, stored in the Drive data file. |
| **Placeholder contact** | One of the 5 made-up iPhone contacts whose Notes field holds an alphabetical range of services (e.g. A–E). |
| **Entry** | One service's text inside a placeholder contact's Notes: name, username and password. |
| **Part** | One separated piece of an entry (e.g. the name). Only the name and username parts are kept. |
| **Import source** | The placeholder contact (or "Pasted" / "Manual") that a service came from. |
| **Work contact** | The work phone number or work email address that will be shut off. |
| **Private contact** | The owner's private phone number or private email address. |
| **Tied to** | Which work contact(s) a service is known to use: Work phone / Work email / Both / Unknown. |
| **Migration checklist** | The four per-service items (login email, login phone, 2FA method, recovery contact), each Unknown / Work / Private / N/A. |
| **Done gate** | The rule in FR-011 that blocks `Done` until every checklist item is Private or N/A. |
| **Not moved** | Status for a service the owner has decided to cancel or drop rather than move. Shown as "Service cancelled / not moved to private". |
| **Resolved** | Status `Done` or `Not moved`. |
| **Final day** | The last working day (Mon–Fri) on or before 2026-12-31, or an earlier date set by the owner. The planning deadline. |
| **Cutoff** | 2026-12-31 24:00, when the work phone and email are shut off. |
| **Critical** | A manual flag for services that must be handled first. |
| **GPM** | Google Password Manager (private Google account). |

---

## 13. Open questions

| # | Question | Owner | Status / default |
|---|----------|-------|------------------|
| OQ-1 | iPhone or Android? Which field holds the data? | Owner | **Resolved v2:** iPhone. 5 placeholder contacts, with services in the Notes field. |
| OQ-2 | Which part of the data holds the username, and which the password? | Owner | **Partly resolved v2:** both are inside each Notes entry. Exact layout → OQ-9. |
| OQ-3 | How should services that are not moved be handled? | Owner | **Resolved v2:** they stay in the list with status `Not moved` and the label "Service cancelled / not moved to private". They count as resolved. |
| OQ-4 | Drive file location: visible in My Drive, or hidden `appDataFolder`? | Owner | Default: visible in My Drive root (A-5). |
| OQ-5 | Should free-text notes per service and a "needs call or branch visit" flag be promoted from the parking lot? | Owner | Default: not in this release. |
| OQ-6 | When are the work phone and email shut off? | Owner | **Resolved v2:** cutoff 2026-12-31 24:00. The final day is the last working day, Thu 2026-12-31 (FR-024). |
| OQ-7 | Should the app warn when the signed-in Google account's domain matches the employer's domain (R-7)? | TBD | Default: not built. The account is only shown (FR-015). |
| OQ-8 | Where will the app be hosted? (D-2) | Owner | Default: `localhost` for the MVP, static hosting later. |
| OQ-9 | *(New v2)* **What does one entry in the Notes look like?** Is it one line per service or several lines? What separator is used between name, username and password? Are there alphabet headings? Is the order always name → username → password? Please share 3–5 lines with **made-up values**. | Owner | Default: one line per entry, consistent separator, order name → username → password (A-2, FR-023 defaults). |
| OQ-10 | *(New v2)* Is 31 Dec a normal working day for you, or should the final day default to an earlier date (e.g. 30 Dec)? | Owner | Default: Thu 2026-12-31, which can be changed in Settings (FR-024). |

---

## PRD quality gates (self-check, 2026-12-07, v2)

- [x] Every **Must** FR has testable acceptance wording. FR-023 sets out its defaults, the separator list, the heading rule and the irregular-entry rule.
- [x] No duplicate FRs: FR-006 (what is kept) and FR-023 (how entries are split) cross-reference each other. FR-004 and FR-022 are two input routes into the same pipeline. FR-008 is dropped, not reused.
- [x] Non-goals do not contradict Must FRs: NG-6 (no Android/CSV) agrees with dropping FR-008; NG-1 agrees with FR-017; NG-5 agrees with FR-015 and FR-016.
- [x] Terms are consistent with the Glossary (§12). "Cancel instead" is replaced everywhere by **Not moved**, and "deadline" is split into **final day** and **cutoff**.
- [x] Security and privacy are covered (NFR-001 to NFR-004, NFR-010, NFR-011). The bigger password exposure from passwords sitting on the same line is handled in R-1.
- [x] Every active FR maps to a wish. FR-019 and FR-021 are marked **New** with a justification.
