import { useQuery } from '@tanstack/react-query'
import { REFRESH_MS } from '../../api/queryClient'
import type { Place } from '../../api/types'
import { fetchLiveWeather } from '../../api/weather'

/** Refreshes every 15 minutes, the model's own interval, and only while the tab is visible. */
export function useLiveWeather(place: Place) {
  return useQuery({
    queryKey: ['live', place.latitude, place.longitude],
    queryFn: ({ signal }) => fetchLiveWeather(place, signal),
    refetchInterval: REFRESH_MS,
  })
}
