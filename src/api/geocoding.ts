import { getJson } from './http'
import type { Place } from './types'

const SEARCH_URL = 'https://geocoding-api.open-meteo.com/v1/search'

/** Open-Meteo returns nothing for a single character. */
export const MIN_SEARCH_LENGTH = 2

export interface PlaceMatch extends Place {
  id: number
}

interface RawSearchResponse {
  results?: {
    id: number
    name: string
    latitude: number
    longitude: number
    country?: string
    admin1?: string
  }[]
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceMatch[]> {
  const name = query.trim()
  if (name.length < MIN_SEARCH_LENGTH) return []
  const body = (await getJson(
    SEARCH_URL,
    { name, count: 8, language: 'en', format: 'json' },
    signal,
  )) as RawSearchResponse
  return (body.results ?? []).map((result) => ({
    id: result.id,
    name: result.name,
    region: result.admin1 || undefined,
    country: result.country || undefined,
    latitude: result.latitude,
    longitude: result.longitude,
  }))
}
