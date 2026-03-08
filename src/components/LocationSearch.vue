<template>
  <div class="row q-col-gutter-md">
    <div class="col-12 col-sm">
      <q-select
        v-model="selectedLocation"
        use-input
        fill-input
        hide-selected
        clearable
        outlined
        dense
        rounded
        :options="locationOptions"
        :option-value="(opt: GeocodingResult) => `${opt.lat},${opt.lon}`"
        :option-label="formatLocation"
        placeholder="City, state, or country..."
        :disable="loading"
        :loading="loading"
        :input-debounce="SEARCH_DEBOUNCE_MS"
        behavior="menu"
        class="location-search-select"
        @filter="onLocationFilter"
        @update:model-value="onLocationSelect"
      >
        <template #prepend>
          <q-icon
            name="place"
            class="text-grey-6"
          />
        </template>
        <template #no-option>
          <q-item>
            <q-item-section class="text-grey-6 text-center">
              {{ filterLoading ? 'Searching...' : 'Type at least 2 characters' }}
            </q-item-section>
          </q-item>
        </template>
      </q-select>
    </div>
    <div class="col-12 col-sm-auto">
      <q-btn
        color="primary"
        icon="search"
        label="Search"
        unelevated
        no-caps
        rounded
        :loading="loading"
        :disable="!lastFilterVal.trim() || lastFilterVal.trim().length < 2"
        class="full-width"
        @click="onSearchClick"
      />
    </div>
  </div>
</template>

<script lang="ts">
export default {
  name: 'LocationSearch',
}
</script>

<script setup lang="ts">
import { ref } from 'vue'
import { SEARCH_DEBOUNCE_MS } from '../config'
import type { GeocodingResult } from '../types/weather'
import { formatLocation } from '../utils/format'
import { fetchGeocodeSuggestions } from '../services/weatherApi'

defineProps<{
  loading: boolean
}>()

const emit = defineEmits<{
  select: [result: GeocodingResult]
  'search-by-text': [query: string]
}>()

const selectedLocation = ref<GeocodingResult | null>(null)
const locationOptions = ref<GeocodingResult[]>([])
const filterLoading = ref(false)
const lastFilterVal = ref('')
let abortController: AbortController | null = null

function onLocationFilter(
  val: string,
  update: (fn: () => void) => void  
) {
  const trimmed = val.trim()
  lastFilterVal.value = trimmed

  if (trimmed.length < 2) {
    abortController?.abort()
    abortController = null
    update(() => {
      locationOptions.value = []
    })
    return
  }

  abortController?.abort()
  abortController = new AbortController()
  const signal = abortController.signal
  filterLoading.value = true
  fetchGeocodeSuggestions(trimmed, signal)
    .then((results) => {
      if (!signal.aborted) {
        update(() => {
          locationOptions.value = results
        })
      }
    })
    .catch(() => {
      if (!signal.aborted) {
        update(() => {
          locationOptions.value = []
        })
      }
    })
    .finally(() => {
      if (abortController?.signal === signal) {
        abortController = null
      }
      filterLoading.value = false
    })
}

function onLocationSelect(opt: GeocodingResult | null) {
  if (opt) {
    selectedLocation.value = opt
    emit('select', opt)
  }
}

function onSearchClick() {
  if (lastFilterVal.value.trim().length >= 2) {
    emit('search-by-text', lastFilterVal.value)
  }
}
</script>

<style scoped>
.location-search-select :deep(.q-field__control) {
  border-radius: 24px;
}
</style>
