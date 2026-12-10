import { describe, expect, it } from 'vitest'
import { toWeekStart, todayString } from '../../rules/dates'
import { mockClient as api } from './mockClient'

const week = toWeekStart(todayString())

describe('mock API', () => {
  it('blocks calls when signed out', async () => {
    await expect(api.getBoard(week)).rejects.toMatchObject({ code: 'unauthorized' })
  })

  it('rejects a week start that is not a Monday', async () => {
    await api.login('ravi@example.com', 'x')
    await expect(api.getBoard('2026-12-09')).rejects.toMatchObject({ code: 'validation' })
  })

  it('does not let a member edit someone else', async () => {
    await expect(api.saveReason('m-meera', week, 'x')).rejects.toMatchObject({ code: 'forbidden' })
  })

  it('submits a complete week and marks it submitted', async () => {
    const entry = await api.submitWeek('m-ravi', week)
    expect(entry.status).toBe('submitted')
  })

  it('locks a submitted week', async () => {
    await expect(api.saveReason('m-ravi', week, 'x')).rejects.toMatchObject({ code: 'locked' })
  })

  it('does not let a member reopen a week', async () => {
    await expect(api.reopenWeek('m-ravi', week)).rejects.toMatchObject({ code: 'forbidden' })
  })

  it('refuses to submit an incomplete week', async () => {
    await api.login('meera@example.com', 'x')
    await expect(api.submitWeek('m-meera', week)).rejects.toMatchObject({ code: 'submitIssues' })
  })

  it('lets an admin reopen a submitted week', async () => {
    await api.login('admin@example.com', 'x')
    const entry = await api.reopenWeek('m-ravi', week)
    expect(entry.status).toBe('pending')
  })

  it('shows a recorded reason on the board', async () => {
    const board = await api.getBoard(week)
    const karthik = board.rows.find((row) => row.memberId === 'm-karthik')
    expect(karthik?.status).toBe('reasonRecorded')
  })
})