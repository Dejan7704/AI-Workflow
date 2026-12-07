import { describe, expect, it } from 'vitest'
import { fixtures } from '../../test/fixtures'
import { DATA_FILE_NAME } from '../config'
import { mockDrive } from './driveStore'
import { applyMockParams } from './params'
import { getMockScenario } from './scenario'

describe('S-000 AC 9: ?seed=<fixture>', () => {
  it('starts the in-memory Drive file with the fixture content', () => {
    const result = applyMockParams('?seed=sample')
    expect(result.errors).toEqual([])
    const files = mockDrive.list()
    expect(files).toHaveLength(1)
    expect(files[0]!.name).toBe(DATA_FILE_NAME)
    expect(JSON.parse(files[0]!.content)).toEqual(fixtures.sample)
  })

  it('an unknown fixture name gives a visible error and seeds nothing', () => {
    const result = applyMockParams('?seed=does-not-exist')
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]).toContain('Unknown seed fixture "does-not-exist"')
    expect(result.errors[0]).toContain('sample')
    expect(mockDrive.list()).toHaveLength(0)
  })

  it('no params changes nothing', () => {
    expect(applyMockParams('')).toEqual({ scenario: null, seed: null, errors: [] })
    expect(mockDrive.list()).toHaveLength(0)
  })
})

describe('S-000 AC 10: ?mockScenario=<name>', () => {
  it('sets a known scenario', () => {
    expect(applyMockParams('?mockScenario=drive-5xx').scenario).toBe('drive-5xx')
    expect(getMockScenario()).toBe('drive-5xx')
  })

  it('an unknown scenario gives a visible error and sets nothing', () => {
    const result = applyMockParams('?mockScenario=meteor')
    expect(result.errors[0]).toContain('Unknown mock scenario "meteor"')
    expect(getMockScenario()).toBeNull()
  })
})
