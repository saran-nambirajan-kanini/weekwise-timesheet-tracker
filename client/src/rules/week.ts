import type {
  DayHours,
  Member,
  ProofSystem,
  SubmitIssue,
  WeekEntry,
  WeekStatus,
  WeekTotals,
} from '../api/types'

// Business rules in one place. They are plain functions with no UI or network
// code, so the same rules can be ported to the C# API and tested on their own.

export const EXPECTED_WEEK_HOURS = 40

export const PROOF_SYSTEMS: readonly ProofSystem[] = ['zoho', 'targetProcess']

export function computeTotals(days: readonly DayHours[]): WeekTotals {
  let billable = 0
  let pto = 0
  for (const day of days) {
    billable += day.billableHours
    pto += day.ptoHours
  }
  return {
    billable,
    pto,
    logged: billable + pto,
    expectedBillable: Math.max(0, EXPECTED_WEEK_HOURS - pto),
  }
}

type SubmissionFields = Pick<WeekEntry, 'submittedAt' | 'reason'>

export function isLocked(entry: Pick<WeekEntry, 'submittedAt'>): boolean {
  return entry.submittedAt !== null
}

/** submitted wins over a recorded reason; otherwise a reason; otherwise pending. */
export function deriveStatus(entry: SubmissionFields): WeekStatus {
  if (entry.submittedAt !== null) return 'submitted'
  if (entry.reason !== null && entry.reason.trim() !== '') return 'reasonRecorded'
  return 'pending'
}

/** The one edit rule: the owner or an admin. */
export function canEditOwnedBy(
  user: Pick<Member, 'id' | 'role'>,
  ownerId: string,
): boolean {
  return user.role === 'admin' || user.id === ownerId
}

/** Editing a week also needs it to be unlocked. Locked weeks must be reopened first. */
export function canEditWeek(
  user: Pick<Member, 'id' | 'role'>,
  entry: Pick<WeekEntry, 'memberId' | 'submittedAt'>,
): boolean {
  return canEditOwnedBy(user, entry.memberId) && !isLocked(entry)
}

export function canReopenWeek(
  user: Pick<Member, 'role'>,
  entry: Pick<WeekEntry, 'submittedAt'>,
): boolean {
  return user.role === 'admin' && isLocked(entry)
}

/**
 * What is stopping this week from being submitted. Empty list means it can be.
 * "Hours entered" means every weekday has some hours (billable or PTO).
 */
export function getSubmitIssues(
  entry: Pick<WeekEntry, 'days' | 'proofs'>,
): SubmitIssue[] {
  const issues: SubmitIssue[] = []
  for (const day of entry.days) {
    if (day.billableHours + day.ptoHours <= 0) {
      issues.push({ code: 'missingHours', date: day.date })
    }
  }
  for (const system of PROOF_SYSTEMS) {
    if (!entry.proofs[system]) issues.push({ code: 'missingProof', system })
  }
  return issues
}

export function canSubmit(entry: Pick<WeekEntry, 'days' | 'proofs'>): boolean {
  return getSubmitIssues(entry).length === 0
}

/** Returns an error message, or null when the days are acceptable. */
export function validateDays(
  days: readonly DayHours[],
  expectedDates: readonly string[],
): string | null {
  if (days.length !== expectedDates.length) {
    return `Expected ${expectedDates.length} days.`
  }
  for (let i = 0; i < days.length; i += 1) {
    const day = days[i]
    if (day.date !== expectedDates[i]) return `Day ${i + 1} must be ${expectedDates[i]}.`
    for (const hours of [day.billableHours, day.ptoHours]) {
      if (!Number.isFinite(hours) || hours < 0) return `${day.date}: hours must be 0 or more.`
    }
    if (day.billableHours + day.ptoHours > 24) {
      return `${day.date}: more than 24 hours in a day.`
    }
  }
  return null
}