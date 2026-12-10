export const MAX_PROOF_BYTES = 10 * 1024 * 1024

export const ALLOWED_PROOF_TYPES: readonly string[] = [
  'image/png',
  'image/jpeg',
  'application/pdf',
]

export type ProofFileCheck = 'ok' | 'fileTooLarge' | 'unsupportedFileType'

/**
 * Client-side check so the user gets quick feedback. The API must repeat this
 * and also check the real file content, not just the declared type.
 */
export function checkProofFile(file: { size: number; type: string }): ProofFileCheck {
  if (file.size > MAX_PROOF_BYTES) return 'fileTooLarge'
  if (!ALLOWED_PROOF_TYPES.includes(file.type)) return 'unsupportedFileType'
  return 'ok'
}