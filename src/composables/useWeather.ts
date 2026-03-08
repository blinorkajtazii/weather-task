import { ref, computed } from 'vue'
import {
  geocode,
  fetchCurrentWeather,
  fetchForecast,
  getErrorMessage,
} from '../services/weatherApi'
import { formatLocation } from '../utils/format'
import { FORECAST_SLOTS_COUNT } from '../config'
import type {
  CurrentWeatherResponse,
  ForecastResponse,
  GeocodingResult,
  WeatherCardData,
  UnitSystem,
} from '../types/weather'

function normalizeCurrent(response: CurrentWeatherResponse): WeatherCardData {
  const w = response.weather?.[0]
  return {
    temp: Math.round(response.main.temp),
    feelsLike: Math.round(response.main.feels_like),
    description: w ? w.description : '',
    icon: w ? w.icon : '01d',
    windSpeed: response.wind?.speed ?? 0,
    humidity: response.main.humidity,
    pressure: response.main.pressure,
  }
}

function normalizeForecastItem(
  item: ForecastResponse['list'][0]
): WeatherCardData & { dt: number } {
  const w = item.weather?.[0]
  return {
    dt: item.dt,
    temp: Math.round(item.main.temp),
    feelsLike: Math.round(item.main.feels_like),
    description: w ? w.description : '',
    icon: w ? w.icon : '01d',
    windSpeed: item.wind?.speed ?? 0,
    humidity: item.main.humidity,
    pressure: item.main.pressure,
  }
}

export function useWeather() {
  const units = ref<UnitSystem>('metric')
  const loading = ref(false)
  const error = ref<string | null>(null)
  const locationName = ref<string>('')
  const currentData = ref<WeatherCardData | null>(null)
  const forecastData = ref<(WeatherCardData & { dt: number })[]>([])
  const coords = ref<{ lat: number; lon: number } | null>(null)

  const hasLocation = computed(() => coords.value !== null)

  async function loadWeather(lat: number, lon: number, displayName: string) {
    loading.value = true
    error.value = null
    try {
      const [current, forecast] = await Promise.all([
        fetchCurrentWeather(lat, lon, units.value),
        fetchForecast(lat, lon, units.value),
      ])

      locationName.value = displayName
      coords.value = { lat, lon }
      currentData.value = normalizeCurrent(current)
      forecastData.value = forecast.list
        .slice(0, FORECAST_SLOTS_COUNT)
        .map(normalizeForecastItem)
    } catch (e) {
      error.value = getErrorMessage(e)
      currentData.value = null
      forecastData.value = []
      coords.value = null
    } finally {
      loading.value = false
    }
  }

  function selectLocation(result: GeocodingResult) {
    loadWeather(result.lat, result.lon, formatLocation(result))
  }

  async function searchLocation(query: string) {
    const q = query.trim()
    if (!q) return

    loading.value = true
    error.value = null
    try {
      const results = await geocode(q)
      const first = results[0]
      if (!first) throw new Error(`No results for "${q}"`)
      await loadWeather(first.lat, first.lon, formatLocation(first))
    } catch (e) {
      error.value = getErrorMessage(e)
      currentData.value = null
      forecastData.value = []
      coords.value = null
    } finally {
      loading.value = false
    }
  }

  async function refresh() {
    if (!coords.value || !locationName.value) return
    await loadWeather(
      coords.value.lat,
      coords.value.lon,
      locationName.value
    )
  }

  function clearError() {
    error.value = null
  }

  return {
    units,
    loading,
    error,
    locationName,
    currentData,
    forecastData,
    hasLocation,
    selectLocation,
    searchLocation,
    refresh,
    clearError,
  }
}
