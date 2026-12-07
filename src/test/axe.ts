import { configureAxe } from 'vitest-axe'

/**
 * axe for component tests (AC-R6). Colour contrast needs real layout and
 * canvas, which jsdom lacks; it is checked in the browser by
 * `@axe-core/playwright` in e2e/ instead.
 */
export const axe = configureAxe({ rules: { 'color-contrast': { enabled: false } } })
