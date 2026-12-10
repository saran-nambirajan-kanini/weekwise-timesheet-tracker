import { addDays, toWeekStart, todayString, weekDays } from '../../rules/dates'
import type { DateString, DayHours, Member, ProofMeta, ProofSystem } from '../types'

// Made-up people and hours for developing the screens. Not real data.

export const SEED_TEAM_ID = 'team-1'

export const seedMembers: Member[] = [
  { id: 'm-admin', teamId: SEED_TEAM_ID, name: 'Anita Admin', email: 'admin@example.com', role: 'admin', active: true },
  { id: 'm-ravi', teamId: SEED_TEAM_ID, name: 'Ravi Kumar', email: 'ravi@example.com', role: 'member', active: true },
  { id: 'm-meera', teamId: SEED_TEAM_ID, name: 'Meera Nair', email: 'meera@example.com', role: 'member', active: true },
  { id: 'm-karthik', teamId: SEED_TEAM_ID, name: 'Karthik S', email: 'karthik@example.com', role: 'member', active: true },
  { id: 'm-divya', teamId: SEED_TEAM_ID, name: 'Divya R', email: 'divya@example.com', role: 'member', active: true },
]

export interface SeedWeek {
  memberId: string
  weekStart: DateString
  days: DayHours[]
  proofs: Partial<Record<ProofSystem, ProofMeta>>
  reason: string | null
  submittedAt: string | null
}

function fullWeek(weekStart: DateString, ptoDayIndex?: number): DayHours[] {
  return weekDays(weekStart).map((date, index) => ({
    date,
    billableHours: index === ptoDayIndex ? 0 : 8,
    ptoHours: index === ptoDayIndex ? 8 : 0,
    comment: index === ptoDayIndex ? 'PTO' : '',
  }))
}

function proof(memberId: string, system: ProofSystem, at: string): ProofMeta {
  return {
    system,
    fileName: `${system}-proof.png`,
    contentType: 'image/png',
    sizeBytes: 54_000,
    uploadedById: memberId,
    uploadedAt: at,
  }
}

/** Last week: everyone submitted. This week: a mix of states. */
export function buildSeedWeeks(): SeedWeek[] {
  const thisWeek = toWeekStart(todayString())
  const lastWeek = addDays(thisWeek, -7)
  const stamp = `${addDays(lastWeek, 4)}T10:00:00.000Z`
  const weeks: SeedWeek[] = []

  for (const member of seedMembers) {
    weeks.push({
      memberId: member.id,
      weekStart: lastWeek,
      days: fullWeek(lastWeek, member.id === 'm-meera' ? 3 : undefined),
      proofs: { zoho: proof(member.id, 'zoho', stamp), targetProcess: proof(member.id, 'targetProcess', stamp) },
      reason: null,
      submittedAt: stamp,
    })
  }

  const thisStamp = `${thisWeek}T09:00:00.000Z`
  weeks.push(
    {
      memberId: 'm-ravi',
      weekStart: thisWeek,
      days: fullWeek(thisWeek),
      proofs: { zoho: proof('m-ravi', 'zoho', thisStamp), targetProcess: proof('m-ravi', 'targetProcess', thisStamp) },
      reason: null,
      submittedAt: null,
    },
    {
      memberId: 'm-meera',
      weekStart: thisWeek,
      days: weekDays(thisWeek).map((date, index) => ({
        date,
        billableHours: index < 2 ? 8 : 0,
        ptoHours: 0,
        comment: '',
      })),
      proofs: { zoho: proof('m-meera', 'zoho', thisStamp) },
      reason: null,
      submittedAt: null,
    },
    {
      memberId: 'm-karthik',
      weekStart: thisWeek,
      days: fullWeek(thisWeek).map((day) => ({ ...day, billableHours: 0, ptoHours: 0 })),
      proofs: {},
      reason: 'On leave, timesheet will be filed on return.',
      submittedAt: null,
    },
  )

  return weeks
}