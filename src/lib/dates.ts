/**
 * Dates are `YYYY-MM-DD` strings and times are `HH:mm` strings, both on the
 * wall clock of the place being viewed. Instants are Unix seconds. Keeping the
 * two apart means a place's date is never read in the device's time zone.
 */

const DAY_MS = 86_400_000

const wallClockFormats = new Map<string, Intl.DateTimeFormat>()

function wallClockFormat(timeZone: string): Intl.DateTimeFormat {
  let format = wallClockFormats.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    wallClockFormats.set(timeZone, format)
  }
  return format
}

export interface WallClock {
  date: string
  time: string
}

/** The date and time shown on a clock in `timeZone` at the given instant. */
export function toWallClock(unixSeconds: number, timeZone: string): WallClock {
  const parts: Record<string, string> = {}
  for (const { type, value } of wallClockFormat(timeZone).formatToParts(unixSeconds * 1000)) {
    parts[type] = value
  }
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  }
}

function toUtcMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`)
}

/** True for a real calendar date written as `YYYY-MM-DD`. */
export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const ms = toUtcMs(value)
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(value)
}

export function addDays(date: string, days: number): string {
  return new Date(toUtcMs(date) + days * DAY_MS).toISOString().slice(0, 10)
}

const shortDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const longDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function formatShortDate(date: string): string {
  return shortDate.format(toUtcMs(date))
}

export function formatLongDate(date: string): string {
  return longDate.format(toUtcMs(date))
}

export function hourToTime(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

/** The zone's offset at an instant, such as `GMT+5:30`. */
export function zoneOffsetLabel(unixSeconds: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(unixSeconds * 1000)
  return parts.find((part) => part.type === 'timeZoneName')?.value ?? timeZone
}
