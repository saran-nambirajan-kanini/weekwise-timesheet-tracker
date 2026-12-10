import type { DateString, DayHours, Member, ProofMeta, ProofSystem } from '../types'

// Made-up people for developing the screens. Not real data.
// The functions that built sample weeks are removed for now.

export const SEED_TEAM_ID = 'team-1'

export const seedMembers: Member[] = [
  { id: 'm-admin', teamId: SEED_TEAM_ID, name: 'Anita Admin', email: 'admin@example.com', role: 'admin', active: true },
  { id: 'm-ravi', teamId: SEED_TEAM_ID, name: 'Ravi Kumar', email: 'ravi@example.com', role: 'member', active: true },
  { id: 'm-meera', teamId: SEED_TEAM_ID, name: 'Meera Nair', email: 'meera@example.com', role: 'member', active: true },
  { id: 'm-karthik', teamId: SEED_TEAM_ID, name: 'Karthik S', email: 'karthik@example.com', role: 'member', active: true },
  { id: 'm-divya', teamId: SEED_TEAM_ID, name: 'Divya R', email: 'divya@example.com', role: 'member', active: true },
]

/** Shape of one sample week. */
export interface SeedWeek {
  memberId: string
  weekStart: DateString
  days: DayHours[]
  proofs: Partial<Record<ProofSystem, ProofMeta>>
  reason: string | null
  submittedAt: string | null
}