import { QueryClient } from '@tanstack/react-query'
import { WeatherApiError } from './http'

export const REFRESH_MS = 15 * 60 * 1000

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: REFRESH_MS,
        // Fail visibly when offline instead of waiting on a loading screen.
        networkMode: 'always',
        // The same bad request or rate limit would only fail again.
        retry: (failures, error) =>
          failures < 1 && !(error instanceof WeatherApiError && error.status < 500),
      },
    },
  })
}
