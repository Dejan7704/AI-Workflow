// vitest-axe 0.1 declares its matcher on the old global `Vi` namespace, which
// Vitest 5 no longer reads. Register `toHaveNoViolations` on Vitest's types.
import 'vitest'
import type { AxeMatchers } from 'vitest-axe/matchers'

declare module 'vitest' {
  interface Assertion<T = any> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
