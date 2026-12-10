import { isWeekStart, weekDays } from '../../rules/dates'
import { checkProofFile } from '../../rules/proof'
import {
  canEditOwnedBy,
  canReopenWeek,
  computeTotals,
  deriveStatus,
  getSubmitIssues,
  isLocked,
  validateDays,
} from '../../rules/week'
import { ApiError, type ApiClient } from '../client'
import type {
  Board,
  BoardRow,
  DateString,
  DayHours,
  Member,
  NewMember,
  ProofSystem,
  WeekEntry,
} from '../types'
import { buildSeedWeeks, SEED_TEAM_ID, seedMembers, type SeedWeek } from './seed'

// In-memory stand-in for the real API. It follows the same rules as the
// contract (docs/api-contract.md) so screens can be built and tested now.
// Data resets on page reload. Any password works for a seeded email.

const members = new Map<string, Member>(seedMembers.map((m) => [m.id, { ...m }]))
const weeks = new Map<string, SeedWeek>(
  buildSeedWeeks().map((w) => [weekKey(w.memberId, w.weekStart), w]),
)
const files = new Map<string, Blob>()
let currentUserId: string | null = null

function weekKey(memberId: string, weekStart: DateString): string {
  return `${memberId}|${weekStart}`
}

function proofKey(memberId: string, weekStart: DateString, system: ProofSystem): string {
  return `${weekKey(memberId, weekStart)}|${system}`
}

function delay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 150))
}

function requireUser(): Member {
  const user = currentUserId ? members.get(currentUserId) : undefined
  if (!user || !user.active) throw new ApiError('unauthorized', 'Please sign in.')
  return user
}

function requireAdmin(): Member {
  const user = requireUser()
  if (user.role !== 'admin') throw new ApiError('forbidden', 'Admins only.')
  return user
}

function requireMember(memberId: string): Member {
  const member = members.get(memberId)
  if (!member) throw new ApiError('notFound', 'Member not found.')
  return member
}

function requireWeekStart(weekStart: DateString): void {
  if (!isWeekStart(weekStart)) {
    throw new ApiError('validation', 'weekStart must be a Monday as YYYY-MM-DD.')
  }
}

function emptyWeek(memberId: string, weekStart: DateString): SeedWeek {
  return {
    memberId,
    weekStart,
    days: weekDays(weekStart).map((date) => ({ date, billableHours: 0, ptoHours: 0, comment: '' })),
    proofs: {},
    reason: null,
    submittedAt: null,
  }
}

/** Read without creating a record. */
function peek(memberId: string, weekStart: DateString): SeedWeek {
  return weeks.get(weekKey(memberId, weekStart)) ?? emptyWeek(memberId, weekStart)
}

function toEntry(week: SeedWeek): WeekEntry {
  return { ...week, status: deriveStatus(week), totals: computeTotals(week.days) }
}

function toRow(member: Member, week: SeedWeek): BoardRow {
  return {
    memberId: member.id,
    memberName: member.name,
    weekStart: week.weekStart,
    status: deriveStatus(week),
    totals: computeTotals(week.days),
    proofs: { zoho: Boolean(week.proofs.zoho), targetProcess: Boolean(week.proofs.targetProcess) },
    reason: week.reason,
  }
}

/** Load a week for changing: checks the edit rule and the lock. */
function loadForEdit(memberId: string, weekStart: DateString): SeedWeek {
  const user = requireUser()
  requireMember(memberId)
  requireWeekStart(weekStart)
  if (!canEditOwnedBy(user, memberId)) {
    throw new ApiError('forbidden', 'Only the owner or an admin can edit this week.')
  }
  const week = peek(memberId, weekStart)
  if (isLocked(week)) throw new ApiError('locked', 'This week is submitted. An admin must reopen it.')
  return week
}

function save(week: SeedWeek): WeekEntry {
  weeks.set(weekKey(week.memberId, week.weekStart), week)
  return toEntry(week)
}

export const mockClient: ApiClient = {
  async login(email, _password) {
    await delay()
    const member = [...members.values()].find((m) => m.email === email && m.active)
    if (!member) throw new ApiError('unauthorized', 'Wrong email or password.')
    currentUserId = member.id
    return { ...member }
  },

  async logout() {
    await delay()
    currentUserId = null
  },

  async me() {
    await delay()
    const user = currentUserId ? members.get(currentUserId) : undefined
    return user ? { ...user } : null
  },

  async listMembers() {
    await delay()
    requireUser()
    return [...members.values()].map((m) => ({ ...m }))
  },

  async createMember(input: NewMember) {
    await delay()
    requireAdmin()
    const email = input.email.trim().toLowerCase()
    if ([...members.values()].some((m) => m.email === email)) {
      throw new ApiError('validation', 'A member with this email already exists.')
    }
    const member: Member = {
      id: `m-${members.size + 1}`,
      teamId: SEED_TEAM_ID,
      name: input.name.trim(),
      email,
      role: input.role,
      active: true,
    }
    members.set(member.id, member)
    return { ...member }
  },

  async updateMember(id, patch) {
    await delay()
    requireAdmin()
    const member = requireMember(id)
    const updated: Member = { ...member, ...patch }
    members.set(id, updated)
    return { ...updated }
  },

  async getBoard(weekStart): Promise<Board> {
    await delay()
    requireUser()
    requireWeekStart(weekStart)
    const rows = [...members.values()]
      .filter((m) => m.active)
      .map((m) => toRow(m, peek(m.id, weekStart)))
    return { weekStart, rows }
  },

  async getHistory(memberId) {
    await delay()
    requireUser()
    const rows: BoardRow[] = []
    for (const week of weeks.values()) {
      if (memberId && week.memberId !== memberId) continue
      const member = members.get(week.memberId)
      if (member) rows.push(toRow(member, week))
    }
    return rows.sort((a, b) => b.weekStart.localeCompare(a.weekStart))
  },

  async getWeek(memberId, weekStart) {
    await delay()
    requireUser()
    requireMember(memberId)
    requireWeekStart(weekStart)
    return toEntry(peek(memberId, weekStart))
  },

  async saveDays(memberId, weekStart, days: DayHours[]) {
    await delay()
    const week = loadForEdit(memberId, weekStart)
    const problem = validateDays(days, weekDays(weekStart))
    if (problem) throw new ApiError('validation', problem)
    return save({ ...week, days: days.map((d) => ({ ...d })) })
  },

  async saveReason(memberId, weekStart, reason) {
    await delay()
    const week = loadForEdit(memberId, weekStart)
    const trimmed = reason?.trim() ?? ''
    return save({ ...week, reason: trimmed === '' ? null : trimmed })
  },

  async uploadProof(memberId, weekStart, system, file) {
    await delay()
    const week = loadForEdit(memberId, weekStart)
    const check = checkProofFile(file)
    if (check === 'fileTooLarge') throw new ApiError('fileTooLarge', 'File is larger than 10 MB.')
    if (check === 'unsupportedFileType') {
      throw new ApiError('unsupportedFileType', 'Use a PNG, JPEG or PDF file.')
    }
    files.set(proofKey(memberId, weekStart, system), file)
    return save({
      ...week,
      proofs: {
        ...week.proofs,
        [system]: {
          system,
          fileName: file.name,
          contentType: file.type,
          sizeBytes: file.size,
          uploadedById: requireUser().id,
          uploadedAt: new Date().toISOString(),
        },
      },
    })
  },

  async deleteProof(memberId, weekStart, system) {
    await delay()
    const week = loadForEdit(memberId, weekStart)
    const proofs = { ...week.proofs }
    delete proofs[system]
    files.delete(proofKey(memberId, weekStart, system))
    return save({ ...week, proofs })
  },

  async downloadProof(memberId, weekStart, system) {
    await delay()
    requireUser()
    requireWeekStart(weekStart)
    const meta = peek(memberId, weekStart).proofs[system]
    if (!meta) throw new ApiError('notFound', 'No proof attached.')
    // Seeded proofs have no real file, so hand back a tiny placeholder.
    return files.get(proofKey(memberId, weekStart, system)) ?? new Blob(['sample proof'], { type: 'text/plain' })
  },

  async submitWeek(memberId, weekStart) {
    await delay()
    const week = loadForEdit(memberId, weekStart)
    const issues = getSubmitIssues(week)
    if (issues.length > 0) {
      throw new ApiError('submitIssues', 'This week cannot be submitted yet.', issues)
    }
    return save({ ...week, reason: null, submittedAt: new Date().toISOString() })
  },

  async reopenWeek(memberId, weekStart) {
    await delay()
    const user = requireUser()
    requireMember(memberId)
    requireWeekStart(weekStart)
    const week = peek(memberId, weekStart)
    if (user.role !== 'admin') throw new ApiError('forbidden', 'Admins only.')
    if (!canReopenWeek(user, week)) throw new ApiError('notLocked', 'This week is not submitted.')
    return save({ ...week, submittedAt: null })
  },
}