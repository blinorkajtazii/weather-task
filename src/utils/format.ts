import type { GeocodingResult } from '../types/weather'

export function formatLocation(item: GeocodingResult): string {
  return [item.name, item.state, item.country].filter(Boolean).join(', ')
}
