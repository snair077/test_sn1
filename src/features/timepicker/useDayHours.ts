import { useQuery } from '@tanstack/react-query'
import { REFRESH_MS } from '../../api/queryClient'
import type { Place } from '../../api/types'
import { fetchDayHours } from '../../api/weather'
import { sourceForDate } from '../../lib/availability'

/** The hours of one date at a place. Dates without data are never requested. */
export function useDayHours(place: Place, date: string, today: string, timeZone: string) {
  const source = sourceForDate(date, today)
  const settled = date < today
  return useQuery({
    queryKey: ['hours', source, place.latitude, place.longitude, date],
    queryFn: ({ signal }) => fetchDayHours(place, date, today, timeZone, signal),
    enabled: source !== null,
    refetchInterval: settled ? false : REFRESH_MS,
  })
}
