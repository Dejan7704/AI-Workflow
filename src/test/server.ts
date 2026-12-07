import { setupServer } from 'msw/node'
import { handlers } from '../google/mock/handlers'

/** The MSW server for Vitest, using the same handlers as the browser mock. */
export const server = setupServer(...handlers)
