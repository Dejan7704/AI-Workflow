# Story validation: S-008 — Mark services as Critical

- Story file: docs/stories/S-008-critical-flag.md
- Validated: 2026-12-07
- Edits applied: 2026-12-07 (all suggested edits applied to the story file)
- Verdict: **Pass**

## Findings

### Blockers
- None.

### Should-fix
- None.

### Nice-to-have
1. **AC 4, "Space or Enter", is ambiguous.** A native checkbox toggles with Space only. A toggle button (`aria-pressed`) toggles with both. Pick the control and state the keys: "a toggle button that toggles with Space and Enter", or "a checkbox that toggles with Space".
2. The list-row toggle must meet WCAG 2.2 target size (2.5.8, at least 24 × 24 px) at 360 px. It sits next to the row's own open action, so mis-taps are likely.
3. Give the row toggle an accessible name that includes the service name (e.g. "Critical: Example Bank"). Otherwise a screen reader hears "Critical" about 100 times.

## Suggested edits (concrete)
- AC 4 → "Given keyboard-only use, when the owner focuses the Critical control (a toggle button with `aria-pressed`), then both Space and Enter toggle it."
- New AC 5 → "Given the list at 360 px, when the Critical toggle is shown in a row, then its target is at least 24 × 24 px and its accessible name includes the service name."

## PRD alignment
- FRs: FR-012 (ACs 1–2). NFR-007 (ACs 3–4). A-6 (manual only) respected in Out of scope.
- Dependencies: S-004 (named). No cycles.
- Gaps: none.
- NFR touchpoints: a11y covered. Target size is a nice-to-have.
