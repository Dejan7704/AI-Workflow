import { fixtures } from '../../test/fixtures'
import { mockDrive } from './driveStore'
import { isMockScenario, MOCK_SCENARIOS, setMockScenario, type MockScenario } from './scenario'

export interface MockParamsResult {
  scenario: MockScenario | null
  seed: string | null
  /** Shown to the owner on the page; an unknown value seeds or changes nothing. */
  errors: string[]
}

/** Applies `?seed=<fixture>` and `?mockScenario=<name>` (architecture.md → Mock Google mode). */
export function applyMockParams(search: string): MockParamsResult {
  const params = new URLSearchParams(search)
  const result: MockParamsResult = { scenario: null, seed: null, errors: [] }

  const scenario = params.get('mockScenario')
  if (scenario !== null) {
    if (isMockScenario(scenario)) {
      setMockScenario(scenario)
      result.scenario = scenario
    } else {
      result.errors.push(`Unknown mock scenario "${scenario}". Known scenarios: ${MOCK_SCENARIOS.join(', ')}.`)
    }
  }

  const seed = params.get('seed')
  if (seed !== null) {
    const fixture = fixtures[seed]
    if (fixture !== undefined) {
      mockDrive.seed(fixture)
      result.seed = seed
    } else {
      result.errors.push(`Unknown seed fixture "${seed}". Known fixtures: ${Object.keys(fixtures).sort().join(', ')}.`)
    }
  }

  return result
}
