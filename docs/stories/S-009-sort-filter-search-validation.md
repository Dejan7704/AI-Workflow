# Story validation: S-009 — Sort, filter and search the inventory

- Story file: docs/stories/S-009-sort-filter-search.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass with actions**

## Findings

### Blockers
- None.

### Should-fix
1. **How filters combine is only half stated.** AC 3 says status is multi-select (OR within the filter). AC 4 says the four *other* filters combine with AND. Nothing says whether **status** and **search** combine with the others, or whether *Tied to*, category and import source are single- or multi-select. A tester can't tell the expected result of "status = In progress + category = Bank + search 'nord'".
2. **Switching back from "Sort by status".** AC 6 resets the sort only through "Clear filters". There should be a way to pick the default sort (Critical first) again directly.
3. **Name order and case-folding for Swedish names.** The owner's data likely has Swedish names (å, ä, ö; see "lösen" in the architecture). "A→Z, case-insensitive" with a plain JS comparison puts `Å/Ä/Ö` in the wrong place and may not match `Å` to `å` reliably. Name the collation: `Intl.Collator('sv', { sensitivity: 'base' })` for sorting, and `toLocaleLowerCase('sv')` for search. Otherwise AC 1 and AC 5 give different results on different implementations.

### Nice-to-have
1. AC 7 and NFR-005: say how it is measured (as in S-003).
2. AC 5: trim leading and trailing spaces in the search text.
3. NFR-008: at 360 px, five filters plus search won't fit in one row. A collapsible "Filters (n)" panel is a reasonable default.
4. Show how many services match ("12 of 104"), which helps the J-2 triage flow.

## Suggested edits (concrete)
- AC 4 → "Given any combination of status, Critical only, *Tied to*, category, import source and search, when several are set, then only services matching **all** of them are shown (AND across filters, OR within a multi-select filter)."
- Add to AC 4 or to Notes → "*Tied to*, category and import source are multi-select, like status." (Or single-select. Pick one.)
- AC 1 add → "Names are compared with `Intl.Collator('sv', { sensitivity: 'base' })`, so 'Åhléns' sorts after 'Zalando'."
- AC 5 add → "Matching is case-insensitive using Swedish rules and ignores leading and trailing spaces."
- New AC 9 → "Given 'Sort by status' is active, when the owner picks 'Critical first', then the default sort is restored without clearing filters."

## PRD alignment
- FRs: FR-013 (ACs 1–6, 8). NFR-005 (AC 7). AC-R4 (ACs 1, 3; the "Not moved stays visible" part is S-005).
- Dependencies: S-005 and S-008 (named). S-003 is implied through the list. No cycles.
- Gaps: none against the PRD. The import-source filter has only "Manual" until import ships. That's acceptable and already noted.
- NFR touchpoints: performance (AC 7), responsiveness (filters at 360 px), a11y (filter controls labelled; result count announced politely).
