import type { DaySummary } from '../../api/types'
import { WeatherIcon } from '../../components/WeatherIcon'
import { formatShortDate } from '../../lib/dates'
import { formatPercent, formatTemperature, type Units } from '../../lib/units'
import { describeWeather } from '../../lib/weatherCodes'

interface DailyOutlookProps {
  days: DaySummary[]
  today: string
  selectedDate: string
  units: Units
  onSelectDate: (date: string) => void
}

export function DailyOutlook({ days, today, selectedDate, units, onSelectDate }: DailyOutlookProps) {
  return (
    <section aria-label="Next 7 days">
      <h2 className="mb-2 text-lg font-semibold">Next 7 days</h2>
      {days.length === 0 && <p className="text-muted">There’s no daily forecast for this place.</p>}
      <ul className="divide-y divide-line overflow-hidden rounded-xl bg-surface">
        {days.map((day) => {
          const { label, icon } = describeWeather(day.weatherCode)
          return (
            <li key={day.date}>
              <button
                type="button"
                aria-pressed={day.date === selectedDate}
                onClick={() => onSelectDate(day.date)}
                className="grid min-h-14 w-full grid-cols-[6.5rem_1fr_auto] items-center gap-3 border-l-4 border-transparent px-3 py-2 text-left -outline-offset-3 hover:bg-raised aria-pressed:border-accent aria-pressed:bg-raised"
              >
                <span className="font-medium whitespace-nowrap">
                  {day.date === today ? 'Today' : formatShortDate(day.date)}
                </span>
                <span className="flex items-center gap-2">
                  <WeatherIcon name={icon} className="size-7 shrink-0" />
                  <span className="text-sm">
                    {label}
                    {day.precipitationChance !== null && (
                      <span className="block text-muted">
                        {formatPercent(day.precipitationChance)} chance of rain or snow
                      </span>
                    )}
                  </span>
                </span>
                <span className="text-right tabular-nums">
                  <span className="sr-only">High </span>
                  <span className="font-semibold">{formatTemperature(day.high, units.temperature)}</span>
                  <span className="sr-only">, low </span>
                  <span className="block text-sm text-muted">
                    {formatTemperature(day.low, units.temperature)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
