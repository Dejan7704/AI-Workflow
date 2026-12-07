import { setupWorker } from 'msw/browser'
import { installFakeGis } from './fakeTokenClient'
import { handlers, scenarioHandlers } from './handlers'
import { applyMockParams, type MockParamsResult } from './params'

/**
 * Starts mock Google mode in the browser: fake GIS token client + MSW worker
 * answering userinfo and Drive. Loaded only through a dynamic import guarded by
 * `VITE_GOOGLE_MODE === 'mock'`, so it is never in the real build.
 */
export async function startMockGoogle(search: string): Promise<MockParamsResult> {
  const result = applyMockParams(search)
  installFakeGis(window)
  const overrides = result.scenario && result.scenario !== 'consent-denied' ? scenarioHandlers[result.scenario] : []
  const worker = setupWorker(...overrides, ...handlers)
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
  return result
}
