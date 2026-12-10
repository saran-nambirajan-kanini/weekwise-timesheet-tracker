import type { ApiClient } from './client'
import { mockClient } from './mock/mockClient'

// The one place that decides which implementation the app uses.
// When the real API exists, an HTTP client replaces mockClient here.
export const api: ApiClient = mockClient

export { ApiError } from './client'
export type { ApiClient } from './client'
export * from './types'