import type {
  ApiErrorCode,
  Board,
  BoardRow,
  DateString,
  DayHours,
  Member,
  NewMember,
  ProofSystem,
  SubmitIssue,
  WeekEntry,
} from './types'

/** Thrown by every ApiClient implementation when a call fails. */
export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly issues: SubmitIssue[] | undefined

  constructor(code: ApiErrorCode, message: string, issues?: SubmitIssue[]) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.issues = issues
  }
}

/**
 * The only way screens talk to the backend. Screens must not call fetch
 * directly, so switching from the mock to the real API is a one-line change.
 */
export interface ApiClient {
  // Session
  login(email: string, password: string): Promise<Member>
  logout(): Promise<void>
  me(): Promise<Member | null>

  // Team (create and update are admin only)
  listMembers(): Promise<Member[]>
  createMember(input: NewMember): Promise<Member>
  updateMember(
    id: string,
    patch: Partial<Pick<Member, 'role' | 'active'>>,
  ): Promise<Member>

  // Board and history (everyone on the team can view)
  getBoard(weekStart: DateString): Promise<Board>
  getHistory(memberId?: string): Promise<BoardRow[]>

  // One member's week (edit: owner or admin, and only while unlocked)
  getWeek(memberId: string, weekStart: DateString): Promise<WeekEntry>
  saveDays(
    memberId: string,
    weekStart: DateString,
    days: DayHours[],
  ): Promise<WeekEntry>
  saveReason(
    memberId: string,
    weekStart: DateString,
    reason: string | null,
  ): Promise<WeekEntry>
  uploadProof(
    memberId: string,
    weekStart: DateString,
    system: ProofSystem,
    file: File,
  ): Promise<WeekEntry>
  deleteProof(
    memberId: string,
    weekStart: DateString,
    system: ProofSystem,
  ): Promise<WeekEntry>
  downloadProof(
    memberId: string,
    weekStart: DateString,
    system: ProofSystem,
  ): Promise<Blob>

  // Lifecycle
  submitWeek(memberId: string, weekStart: DateString): Promise<WeekEntry>
  /** Admin only. */
  reopenWeek(memberId: string, weekStart: DateString): Promise<WeekEntry>
}