export interface GeocodingResult {
  name: string
  lat: number
  lon: number
  country: string
  state?: string
}

export interface CurrentWeatherMain {
  temp: number
  feels_like: number
  pressure: number
  humidity: number
}

export interface WeatherCondition {
  id: number
  main: string
  description: string
  icon: string
}

export interface WindData {
  speed: number
  deg?: number
  gust?: number
}

export interface CurrentWeatherResponse {
  coord: { lon: number; lat: number }
  weather: WeatherCondition[]
  main: CurrentWeatherMain
  wind: WindData
  name: string
  sys: { country: string }
}

export interface ForecastListItem {
  dt: number
  main: CurrentWeatherMain
  weather: WeatherCondition[]
  wind: WindData
  dt_txt: string
}

export interface ForecastResponse {
  list: ForecastListItem[]
  city: {
    name: string
    country: string
    coord: { lat: number; lon: number }
  }
}

export interface WeatherCardData {
  temp: number
  feelsLike: number
  description: string
  icon: string
  windSpeed: number
  humidity: number
  pressure: number
}

export type UnitSystem = 'metric' | 'imperial'
