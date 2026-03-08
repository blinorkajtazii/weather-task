/**
 * OpenWeatherMap API client.
 * Uses Geocoding, Current Weather, and 5-Day Forecast APIs (free tier).
 * API key must be set via VITE_OPENWEATHER_API_KEY.
 */

import axios, { type AxiosError } from 'axios'
import {
  GEOCODE_LIMIT,
  REQUEST_TIMEOUT_MS,
} from '../config'
import type {
  GeocodingResult,
  CurrentWeatherResponse,
  ForecastResponse,
} from '../types/weather'

const BASE_URL = 'https://api.openweathermap.org'

function getApiKey(): string {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY
  if (!key || typeof key !== 'string' || key.trim() === '') {
    throw new Error('API key missing. Set VITE_OPENWEATHER_API_KEY in .env')
  }
  return key.trim()
}

/**
 * Validate API key at startup. Throws if not configured.
 * Call before mounting the app to show a clear error instead of failing later.
 */
export function checkApiKey(): void {
  getApiKey()
}

/**
 * Map HTTP/API errors to user-friendly messages.
 * @param error - Caught error (AxiosError or Error)
 * @returns User-facing message string
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string }>
    const status = axiosError.response?.status
    const message = axiosError.response?.data?.message

    if (status === 401 || status === 403) {
      return 'Invalid API key. Check your .env configuration.'
    }
    if (status === 404) {
      return message || 'Location not found.'
    }
    if (status === 429) {
      return 'Too many requests. Please try again later.'
    }
    if (axiosError.code === 'ERR_NETWORK') {
      return 'Could not load weather. Check your connection.'
    }
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'An unexpected error occurred. Please try again.'
}

/**
 * Geocoding suggestions: returns location options without throwing.
 * Use for autocomplete - returns empty array on error or no results.
 * @param query - Search query string
 * @param signal - Optional AbortSignal to cancel the request
 */
export async function fetchGeocodeSuggestions(
  query: string,
  signal?: AbortSignal
): Promise<GeocodingResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  try {
    const key = getApiKey()
    const { data } = await axios.get<GeocodingResult[]>(
      `${BASE_URL}/geo/1.0/direct`,
      {
        params: { q: trimmed, limit: GEOCODE_LIMIT, appid: key },
        signal,
        timeout: REQUEST_TIMEOUT_MS,
      }
    )
    return Array.isArray(data) ? data : []
  } catch (err) {
    if (axios.isAxiosError(err) && err.name === 'CanceledError') {
      return []
    }
    return []
  }
}

/**
 * Geocoding: convert city name to lat/lon.
 * @param query City name (e.g. "London", "London,GB")
 */
export async function geocode(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) {
    throw new Error('Please enter at least 2 characters to search.')
  }

  const key = getApiKey()
  const { data } = await axios.get<GeocodingResult[]>(
    `${BASE_URL}/geo/1.0/direct`,
    {
      params: { q: trimmed, limit: GEOCODE_LIMIT, appid: key },
      timeout: REQUEST_TIMEOUT_MS,
    }
  )

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`No results for "${trimmed}"`)
  }

  return data
}

/**
 * Fetch current weather for a location.
 * @param lat - Latitude
 * @param lon - Longitude
 * @param units - 'metric' or 'imperial'
 */
export async function fetchCurrentWeather(
  lat: number,
  lon: number,
  units: 'metric' | 'imperial'
): Promise<CurrentWeatherResponse> {
  const key = getApiKey()
  const { data } = await axios.get<CurrentWeatherResponse>(
    `${BASE_URL}/data/2.5/weather`,
    {
      params: { lat, lon, units, appid: key },
      timeout: REQUEST_TIMEOUT_MS,
    }
  )
  return data
}

/**
 * Fetch 5-day forecast for a location (3-hour intervals).
 * @param lat - Latitude
 * @param lon - Longitude
 * @param units - 'metric' or 'imperial'
 */
export async function fetchForecast(
  lat: number,
  lon: number,
  units: 'metric' | 'imperial'
): Promise<ForecastResponse> {
  const key = getApiKey()
  const { data } = await axios.get<ForecastResponse>(
    `${BASE_URL}/data/2.5/forecast`,
    {
      params: { lat, lon, units, appid: key },
      timeout: REQUEST_TIMEOUT_MS,
    }
  )
  return data
}
