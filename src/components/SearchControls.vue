<template>
  <q-card
    flat
    bordered
    class="search-controls-card q-mb-md"
  >
    <q-card-section class="q-pb-sm">
      <location-search
        :loading="loading"
        @select="$emit('select', $event)"
        @search-by-text="$emit('search-by-text', $event)"
      />
    </q-card-section>
    <q-separator />
    <q-card-section class="q-py-sm">
      <div class="row items-center justify-between q-gutter-md">
        <div class="row items-center q-gutter-sm">
          <span class="text-caption text-grey-7">Units</span>
          <q-btn-toggle
            :model-value="units"
            :options="[
              { label: '°C', value: 'metric' },
              { label: '°F', value: 'imperial' },
            ]"
            dense
            no-caps
            unelevated
            rounded
            toggle-color="primary"
            class="unit-toggle"
            @update:model-value="$emit('update:units', $event)"
          />
        </div>
        <q-btn
          round
          flat
          icon="refresh"
          color="primary"
          :disable="!hasLocation"
          :loading="loading"
          class="refresh-btn"
          @click="$emit('refresh')"
        >
          <q-tooltip>Refresh weather data</q-tooltip>
        </q-btn>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import type { GeocodingResult } from '../types/weather'
import type { UnitSystem } from '../types/weather'
import LocationSearch from './LocationSearch.vue'

defineProps<{
  loading: boolean
  hasLocation: boolean
  units: UnitSystem
}>()

defineEmits<{
  select: [result: GeocodingResult]
  'search-by-text': [query: string]
  refresh: []
  'update:units': [value: UnitSystem]
}>()
</script>

<style scoped>
.search-controls-card {
  border-radius: 12px;
  overflow: visible;
}

.unit-toggle {
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.unit-toggle :deep(.q-btn) {
  min-width: 64px;
  justify-content: center;
}

.refresh-btn {
  margin-left: auto;
}
</style>
