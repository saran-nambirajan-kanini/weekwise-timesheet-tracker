// Shared API types. These match docs/api-contract.md.
// tsconfig uses erasableSyntaxOnly, so we use string unions instead of enums.

/** A calendar date as "YYYY-MM-DD". A week start is always a Monday. */
export type DateString = string

export type Role = 'member' | 'admin'

/** The two systems a teammate attaches proof for. */
export type ProofSystem = 'zoho' | 'targetProcess'

/**
 * Worked out from the data, never stored:
 * submitted if submittedAt is set, reasonRecorded if there is a reason,
 * pending otherwise.
 */
export type WeekStatus = 'pending' | 'submitted' | 'reasonRecorded'

export interface Member {
  id: string
  teamId: string
  name: string
  email: string
  role: Role
  active: boolean
}

export interface NewMember {
  name: string
  email: string
  role: Role
}

export interface DayHours {
  date: DateString
  billableHours: number
  ptoHours: number
  comment: string
}

export interface ProofMeta {
  system: ProofSystem
  fileName: string
  contentType: string
  sizeBytes: number
  uploadedById: string
  uploadedAt: string
}

export interface WeekTotals {
  billable: number
  pto: number
  logged: number
  expectedBillable: number
}

export interface WeekEntry {
  memberId: string
  weekStart: DateString
  days: DayHours[]
  proofs: Partial<Record<ProofSystem, ProofMeta>>
  reason: string | null
  submittedAt: string | null
  status: WeekStatus
  totals: WeekTotals
}

export interface BoardRow {
  memberId: string
  memberName: string
  weekStart: DateString
  status: WeekStatus
  totals: WeekTotals
  proofs: Record<ProofSystem, boolean>
  reason: string | null
}

export interface Board {
  weekStart: DateString
  rows: BoardRow[]
}

export type SubmitIssue =
  | { code: 'missingProof'; system: ProofSystem }
  | { code: 'missingHours'; date: DateString }

export type ApiErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'validation'
  | 'locked'
  | 'notLocked'
  | 'submitIssues'
  | 'fileTooLarge'
  | 'unsupportedFileType'

export interface ApiErrorBody {
  code: ApiErrorCode
  message: string
  issues?: SubmitIssue[]
}