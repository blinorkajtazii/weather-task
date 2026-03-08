<template>
  <q-card
    flat
    bordered
    class="weather-card"
    :class="{ 'weather-card--compact': compact }"
  >
    <q-card-section>
      <div class="row items-center q-gutter-md">
        <img
          :src="iconUrl"
          :alt="weather.description"
          class="weather-card__icon"
          width="64"
          height="64"
        >
        <div class="col">
          <div
            v-if="location"
            class="text-h6 text-weight-medium q-mb-xs"
          >
            {{ location }}
          </div>
          <div
            v-if="timestamp"
            class="text-caption text-grey-7 q-mb-sm"
          >
            {{ formattedTimestamp }}
          </div>
          <div class="text-h4 text-weight-bold">
            {{ weather.temp }}{{ tempLabel }}
          </div>
          <div class="text-body2 text-grey-7">
            Feels like {{ weather.feelsLike }}{{ tempLabel }}
          </div>
        </div>
      </div>
    </q-card-section>
    <q-card-section class="q-pt-none">
      <div class="text-body2 text-capitalize q-mb-sm">
        {{ weather.description }}
      </div>
      <div class="row q-gutter-md text-body2">
        <span>
          <q-icon
            name="air"
            size="sm"
          />
          Wind: {{ weather.windSpeed }} {{ speedLabel }}
        </span>
        <span>
          <q-icon
            name="water_drop"
            size="sm"
          />
          Humidity: {{ weather.humidity }}%
        </span>
        <span>
          <q-icon
            name="speed"
            size="sm"
          />
          {{ weather.pressure }} hPa
        </span>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { WeatherCardData, UnitSystem } from '../types/weather'

const props = withDefaults(
  defineProps<{
    weather: WeatherCardData
    location?: string
    timestamp?: number
    units?: UnitSystem
    compact?: boolean
  }>(),
  {
    location: undefined,
    timestamp: undefined,
    units: 'metric',
    compact: false,
  }
)

const iconUrl = computed(
  () => `https://openweathermap.org/img/wn/${props.weather.icon}@2x.png`
)

const tempLabel = computed(() =>
  props.units === 'metric' ? '°C' : '°F'
)

const speedLabel = computed(() =>
  props.units === 'metric' ? 'm/s' : 'mph'
)

const formattedTimestamp = computed(() => {
  if (props.timestamp == null) return ''
  const d = new Date(props.timestamp * 1000)
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
})
</script>

<style scoped>
.weather-card {
  border-radius: 12px;
  transition: box-shadow 0.2s ease;
}

.weather-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.weather-card--compact .weather-card__icon {
  width: 48px;
  height: 48px;
}

.weather-card--compact .text-h4 {
  font-size: 1.5rem;
}
</style>
