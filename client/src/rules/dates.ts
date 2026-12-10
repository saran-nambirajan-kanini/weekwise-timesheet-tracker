import type { DateString } from '../api/types'

// All date maths is done in UTC on "YYYY-MM-DD" strings, so the result never
// depends on the user's time zone.

const MS_PER_DAY = 86_400_000

function parse(date: DateString): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

function format(date: Date): DateString {
  return date.toISOString().slice(0, 10)
}

export function isDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  return format(parse(value)) === value
}

export function addDays(date: DateString, days: number): DateString {
  return format(new Date(parse(date).getTime() + days * MS_PER_DAY))
}

/** True when the date is a Monday. */
export function isWeekStart(date: DateString): boolean {
  return isDateString(date) && parse(date).getUTCDay() === 1
}

/** The Monday of the week that contains the given date. */
export function toWeekStart(date: DateString): DateString {
  const dayOfWeek = parse(date).getUTCDay() // 0 = Sunday
  const daysSinceMonday = (dayOfWeek + 6) % 7
  return addDays(date, -daysSinceMonday)
}

/** Monday to Friday dates for a week start. */
export function weekDays(weekStart: DateString): DateString[] {
  return [0, 1, 2, 3, 4].map((offset) => addDays(weekStart, offset))
}

/** Today's date in the user's local time zone, as "YYYY-MM-DD". */
export function todayString(): DateString {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}