import type { ApiClient } from '../client'

// Placeholder for the mock API. It has the same shape as ApiClient but no
// logic yet: every call fails with "Not implemented". The real behaviour is
// added later, either here or in an HTTP client for the ASP.NET Core API.
// Methods take no parameters on purpose: TypeScript accepts that for an
// interface, and it avoids unused-parameter errors.

export const mockClient: ApiClient = {
  // Session
  login: () => Promise.reject(new Error('Not implemented: login')),
  logout: () => Promise.reject(new Error('Not implemented: logout')),
  me: () => Promise.reject(new Error('Not implemented: me')),

  // Team
  listMembers: () => Promise.reject(new Error('Not implemented: listMembers')),
  createMember: () => Promise.reject(new Error('Not implemented: createMember')),
  updateMember: () => Promise.reject(new Error('Not implemented: updateMember')),

  // Board and history
  getBoard: () => Promise.reject(new Error('Not implemented: getBoard')),
  getHistory: () => Promise.reject(new Error('Not implemented: getHistory')),

  // One member's week
  getWeek: () => Promise.reject(new Error('Not implemented: getWeek')),
  saveDays: () => Promise.reject(new Error('Not implemented: saveDays')),
  saveReason: () => Promise.reject(new Error('Not implemented: saveReason')),
  uploadProof: () => Promise.reject(new Error('Not implemented: uploadProof')),
  deleteProof: () => Promise.reject(new Error('Not implemented: deleteProof')),
  downloadProof: () => Promise.reject(new Error('Not implemented: downloadProof')),

  // Lifecycle
  submitWeek: () => Promise.reject(new Error('Not implemented: submitWeek')),
  reopenWeek: () => Promise.reject(new Error('Not implemented: reopenWeek')),
}