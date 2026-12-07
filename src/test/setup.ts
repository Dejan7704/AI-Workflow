import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, expect } from 'vitest'
import * as axeMatchers from 'vitest-axe/matchers'
import { resetAuthForTests } from '../google/auth'
import { installFakeGis } from '../google/mock/fakeTokenClient'
import { resetMockGoogle } from '../google/mock/reset'
import { server } from './server'

expect.extend(axeMatchers)

// Any request without a handler fails the test (no real network in tests).
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
// As in the browser in mock mode: window.google is the fake GIS.
// Node-environment tests (scripts, config) have no window.
beforeEach(() => {
  if (typeof window !== 'undefined') installFakeGis(window)
})
afterEach(() => {
  cleanup()
  resetAuthForTests()
  server.resetHandlers()
  resetMockGoogle()
})
afterAll(() => server.close())
