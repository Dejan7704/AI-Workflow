import { mockDrive } from './driveStore'
import { resetFakeTokenClient } from './fakeTokenClient'
import { setMockScenario } from './scenario'

/** Puts all mock Google state back to a fresh page load (used between tests). */
export function resetMockGoogle(): void {
  mockDrive.reset()
  resetFakeTokenClient()
  setMockScenario(null)
}
