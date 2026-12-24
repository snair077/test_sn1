export class WeatherApiError extends Error {
  readonly status: number

  constructor(status: number, reason: string) {
    super(reason)
    this.name = 'WeatherApiError'
    this.status = status
  }
}

/** What the user can do about a failed request, in plain words. */
export function failureAdvice(error: unknown): string {
  return error instanceof WeatherApiError && error.status === 429
    ? 'The weather service has reached its request limit. Try again later.'
    : 'Check your connection and try again.'
}

export type QueryParams = Record<string, string | number>

function reasonFrom(body: unknown): string | undefined {
  if (typeof body === 'object' && body !== null && 'reason' in body) {
    return String(body.reason)
  }
  return undefined
}

/** Fetches JSON from Open-Meteo. The reason for a failure is logged, not shown to the user. */
export async function getJson(base: string, params: QueryParams, signal?: AbortSignal): Promise<unknown> {
  const url = new URL(base)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value))

  const response = await fetch(url, { signal })
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => undefined)
    const reason = reasonFrom(body) ?? `HTTP ${response.status}`
    console.error(`Open-Meteo request failed: ${reason}`)
    throw new WeatherApiError(response.status, reason)
  }
  return response.json()
}
