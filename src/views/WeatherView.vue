<template>
  <q-page class="q-pa-md">
    <div
      class="q-mx-auto"
      style="max-width: 900px"
    >
      <h1 class="text-h4 text-weight-bold text-center q-mb-md">
        Weather App
      </h1>

      <search-controls
        :loading="loading"
        :has-location="hasLocation"
        :units="units"
        @select="selectLocation"
        @search-by-text="searchLocation"
        @refresh="refresh"
        @update:units="onUnitsChange"
      />

      <q-banner
        v-if="error"
        class="bg-negative text-white q-mb-md"
        rounded
      >
        <template #avatar>
          <q-icon name="error" />
        </template>
        {{ error }}
        <template #action>
          <q-btn
            flat
            label="Dismiss"
            @click="clearError"
          />
        </template>
      </q-banner>

      <q-linear-progress
        v-if="loading"
        indeterminate
        color="primary"
        class="q-mb-md"
      />

      <weather-card
        v-if="currentData && locationName"
        :weather="currentData"
        :location="locationName"
        :units="units"
        class="q-mb-lg"
      />

      <section
        v-if="forecastData.length"
        class="q-mb-md"
      >
        <h2 class="text-h6 text-weight-medium q-mb-sm">
          5-Day Forecast
        </h2>
        <div class="row q-col-gutter-md">
          <div
            v-for="slot in forecastData"
            :key="slot.dt"
            class="col-12 col-sm-6 col-md-4"
          >
            <weather-card
              :weather="slot"
              :timestamp="slot.dt"
              :units="units"
              compact
            />
          </div>
        </div>
      </section>

      <q-card
        v-if="!loading && !currentData && !error"
        flat
        bordered
        class="text-center q-pa-xl text-grey-7"
      >
        <q-icon
          name="cloud"
          size="64px"
          class="q-mb-md"
        />
        <p class="text-body1">
          Search for a location to see the weather
        </p>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import SearchControls from '../components/SearchControls.vue'
import WeatherCard from '../components/WeatherCard.vue'
import { useWeather } from '../composables/useWeather'

const {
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
} = useWeather()

function onUnitsChange(newUnits: 'metric' | 'imperial') {
  units.value = newUnits
  refresh()
}
</script>
