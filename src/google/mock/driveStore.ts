import { DATA_FILE_NAME } from '../config'

/**
 * The mock Drive: files live in module memory only, so they are gone after a
 * page reload. Nothing goes to browser storage (NFR-001).
 */
export interface MockDriveFile {
  id: string
  name: string
  mimeType: string
  parents: string[]
  /** Drive's `version`: increases on every change. Sent as a string, like Drive. */
  version: number
  modifiedTime: string
  content: string
  trashed: boolean
}

const files = new Map<string, MockDriveFile>()
let idCounter = 0
let lastTime = 0

/** Strictly increasing timestamps, so "most recently modified" is well defined. */
function nextModifiedTime(): string {
  lastTime = Math.max(Date.now(), lastTime + 1)
  return new Date(lastTime).toISOString()
}

export const mockDrive = {
  reset(): void {
    files.clear()
    idCounter = 0
    lastTime = 0
  },

  list(): MockDriveFile[] {
    return [...files.values()].filter((f) => !f.trashed)
  },

  get(id: string): MockDriveFile | undefined {
    const file = files.get(id)
    return file && !file.trashed ? file : undefined
  },

  create(input: { name: string; mimeType?: string; parents?: string[]; content: string }): MockDriveFile {
    idCounter += 1
    const file: MockDriveFile = {
      id: `mock-file-${idCounter}`,
      name: input.name,
      mimeType: input.mimeType ?? 'application/json',
      parents: input.parents ?? ['root'],
      version: 1,
      modifiedTime: nextModifiedTime(),
      content: input.content,
      trashed: false,
    }
    files.set(file.id, file)
    return file
  },

  update(id: string, content: string): MockDriveFile | undefined {
    const file = mockDrive.get(id)
    if (!file) return undefined
    file.content = content
    file.version += 1
    file.modifiedTime = nextModifiedTime()
    return file
  },

  /** Simulates an edit from another device (scenario `conflict`). */
  touchFromAnotherDevice(id: string): void {
    const file = mockDrive.get(id)
    if (!file) return
    file.version += 1
    file.modifiedTime = nextModifiedTime()
  },

  /** Puts a fixture in place as the app's data file (`?seed=`). */
  seed(content: unknown): MockDriveFile {
    return mockDrive.create({ name: DATA_FILE_NAME, content: JSON.stringify(content, null, 2) })
  },
}
