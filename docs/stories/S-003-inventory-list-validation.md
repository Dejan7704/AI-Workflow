# Story validation: S-003 — View the inventory list

- Story file: docs/stories/S-003-inventory-list.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Findings

### Blockers
- None.

### Should-fix
1. **AC 8 says "exactly the FR-002 fields", but the architecture adds more.** The file shape in `architecture.md` adds `id`, `createdAt` and `updatedAt`. An implementation that follows the architecture would fail AC 8 as written.
2. **AC 8 lists only some defaults.** It omits `checklist` (all four `Unknown`), `passwordInGpm: false`, `passwordRemovedFromContacts: false`, `username` (empty) and `accountSettingsUrl` (empty). This story "defines the shared service type", so list all of them.
3. **AC 7 says "opened", but S-003 has nothing to open.** The detail or edit view is first built in S-004. Either S-003 makes rows focusable only, and S-004 adds the open action, or the story says what "open" does here.
4. **AC 2 says "a way to add a service", but adding is S-004.** As written, S-003 can't meet AC 2 alone. Make it a button that S-004 wires up, or move the button to S-004.

### Nice-to-have
1. AC 5 and NFR-005: say how it is measured (e.g. a Playwright timing on the `vite preview` build, from data loaded to last row painted), so "under 1 s" can be checked the same way each time.
2. AC 6: "readable without horizontal scrolling" can be tested as `document.documentElement.scrollWidth <= 360` in a 360 px Playwright viewport. Say so.
3. The default values also appear in S-005 AC 1, S-006 AC 1, S-008 AC 1 and S-010 AC 1. That's harmless, but say in this story that it is the single source of the defaults.

## Suggested edits (concrete)
- AC 8 → "Given the stored service model, when it is inspected in code and in the Drive JSON, then it has the FR-002 fields plus `id`, `createdAt` and `updatedAt` (`architecture.md`), with defaults `category: Other`, `tiedTo: Unknown`, `critical: false`, `status: Not started`, all four checklist items `Unknown`, `passwordInGpm: false`, `passwordRemovedFromContacts: false`, and has no password field."
- AC 7 → "Given keyboard-only use, when the owner tabs through the list, then every row is reachable in order and has a visible focus indicator. (Opening a row is added in S-004.)"
- AC 2 → "…then an empty-state message is shown ('No services yet'). The 'Add service' action is added in S-004."
- Or: move the empty-state "Add service" button into S-004 AC 1.

## PRD alignment
- FRs: FR-001 (ACs 1, 3), FR-002 (AC 8). NFR-005 (AC 5), NFR-007 (ACs 4, 7), NFR-008 (AC 6). FR-017 (no password field, AC 8).
- Dependencies: S-002 (named; can start on fixture data). No cycles.
- Gaps: none. Import is correctly held back (PRD validation blocker).
- NFR touchpoints: performance, a11y and responsiveness are all present as ACs. Good.
