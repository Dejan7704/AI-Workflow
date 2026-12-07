/** architecture.md → Mock Google mode → Scenarios. */
export const MOCK_SCENARIOS = [
  'consent-denied',
  'userinfo-fails',
  'drive-5xx',
  'drive-401',
  'conflict',
] as const

export type MockScenario = (typeof MOCK_SCENARIOS)[number]

let current: MockScenario | null = null

export function isMockScenario(value: string): value is MockScenario {
  return (MOCK_SCENARIOS as readonly string[]).includes(value)
}

export function getMockScenario(): MockScenario | null {
  return current
}

export function setMockScenario(scenario: MockScenario | null): void {
  current = scenario
}
