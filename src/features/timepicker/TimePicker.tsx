import { useId, useState } from 'react'
import { availableRange } from '../../lib/availability'
import { addDays, formatLongDate, hourToTime, isCalendarDate } from '../../lib/dates'
import type { Selection } from '../../viewState'

const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const CONTROL = 'h-11 rounded-lg border border-line bg-surface px-3 disabled:opacity-50'

interface TimePickerProps {
  shown: Selection
  isLive: boolean
  today: string
  onSelect: (selection: Selection | null) => void
}

export function TimePicker({ shown, isLive, today, onSelect }: TimePickerProps) {
  const id = useId()
  const { first, last } = availableRange(today)

  // A date input reports an empty value while a date is half typed. Hold that
  // here, because writing the old date back would wipe what was typed.
  const [draft, setDraft] = useState(shown.date)
  const [syncedDate, setSyncedDate] = useState(shown.date)
  if (shown.date !== syncedDate) {
    setSyncedDate(shown.date)
    setDraft(shown.date)
  }

  const step = (days: number) => onSelect({ ...shown, date: addDays(shown.date, days) })

  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-lg font-semibold">
        Pick a date and time
      </h2>
      <p id={`${id}-hint`} className="text-sm text-muted">
        In the place’s local time, from 1940 to {formatLongDate(last)}.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <button
          type="button"
          aria-label="Previous day"
          className={CONTROL}
          disabled={shown.date <= first}
          onClick={() => step(-1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <label className="text-sm font-medium">
          <span className="mb-1 block">Date</span>
          <input
            type="date"
            aria-describedby={`${id}-hint`}
            className={`${CONTROL} text-base font-normal`}
            min={first}
            max={last}
            value={draft}
            onChange={(event) => {
              const date = event.target.value
              setDraft(date)
              if (isCalendarDate(date)) onSelect({ ...shown, date })
            }}
            onBlur={() => setDraft(shown.date)}
          />
        </label>
        <button
          type="button"
          aria-label="Next day"
          className={CONTROL}
          disabled={shown.date >= last}
          onClick={() => step(1)}
        >
          <span aria-hidden="true">→</span>
        </button>
        <label className="text-sm font-medium">
          <span className="mb-1 block">Time</span>
          <select
            className={`${CONTROL} text-base font-normal`}
            value={shown.hour}
            onChange={(event) => onSelect({ ...shown, hour: Number(event.target.value) })}
          >
            {HOURS.map((hour) => (
              <option key={hour} value={hour}>
                {hourToTime(hour)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={isLive}
          onClick={() => onSelect(null)}
          className="h-11 rounded-lg bg-accent px-4 font-medium text-on-accent disabled:bg-raised disabled:text-muted"
        >
          {isLive ? 'Showing live' : 'Back to live'}
        </button>
      </div>
    </section>
  )
}
