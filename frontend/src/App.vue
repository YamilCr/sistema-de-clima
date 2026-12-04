<script setup>
import { Clock3, CloudSun, MapPin } from '@lucide/vue'
import { nextTick, onMounted, useTemplateRef } from 'vue'
import CitySearch from './components/CitySearch.vue'
import StatusMessage from './components/StatusMessage.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import UpdateControls from './components/UpdateControls.vue'
import WeatherCard from './components/WeatherCard.vue'
import WeatherIllustration from './components/WeatherIllustration.vue'
import { useCitySearch } from './composables/useCitySearch.js'
import { useWeather } from './composables/useWeather.js'
import { weatherRefreshIntervalMinutes } from './config/weatherConfig.js'
import { weatherMetrics } from './config/weatherMetrics.js'
import { formatCityRegion } from './utils/weatherFormat.js'

const cityHeading = useTemplateRef('city-heading')
const {
  query, searchResults, searchStatus, searchMessage, updateQuery, searchCities,
} = useCitySearch()
const {
  city, readings, weatherMessage, storageMessage, loadingMetrics, allLoading, canRetryWeather,
  selectCity, isStale, refreshMetric, refreshAll, retryWeather,
} = useWeather()

onMounted(refreshAll)

async function chooseCity(selectedCity) {
  updateQuery('')
  selectCity(selectedCity)
  await nextTick()
  cityHeading.value?.focus({ preventScroll: true })
}
</script>

<template>
  <header class="site-header">
    <div class="page-width flex min-h-17 items-center justify-between gap-3 py-3">
      <div class="flex items-center gap-3">
        <span class="brand-icon grid size-10 shrink-0 place-items-center rounded-xl">
          <CloudSun :size="23" :stroke-width="1.75" aria-hidden="true" />
        </span>
        <h1 class="text-xl leading-tight font-bold tracking-tight sm:text-2xl">MyWeather</h1>
      </div>
      <ThemeToggle />
    </div>
  </header>

  <main class="page-width pb-6 pt-7 sm:pt-8">
    <CitySearch
      :query="query"
      :results="searchResults"
      :status="searchStatus"
      :message="searchMessage"
      @update:query="updateQuery"
      @search="searchCities"
      @select="chooseCity"
      @retry="searchCities"
    />

    <section class="location-hero mt-5" aria-labelledby="active-city">
      <div class="min-w-0">
        <MapPin class="mb-3 size-6 text-accent sm:mb-4 sm:size-7" :stroke-width="1.8" aria-hidden="true" />
        <h2 id="active-city" ref="city-heading" tabindex="-1" class="location-heading wrap-break-word">
          {{ city.nombre }}
        </h2>
        <p v-if="formatCityRegion(city)" class="mt-2 text-base font-medium text-soft sm:mt-3 sm:text-lg">
          {{ formatCityRegion(city) }}
        </p>
      </div>
      <WeatherIllustration class="location-art" />
    </section>

    <section class="mt-7 sm:mt-8" aria-labelledby="conditions-heading">
      <h2 id="conditions-heading" class="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
        Condiciones actuales
      </h2>
      <div class="metric-grid grid gap-3 sm:gap-4 md:grid-cols-3">
        <WeatherCard
          v-for="metric in weatherMetrics"
          :key="metric.id"
          :metric="metric"
          :lectura="readings[metric.id]"
          :loading="loadingMetrics.includes(metric.id)"
          :stale="isStale(metric.id)"
          @refresh="refreshMetric"
        />
      </div>
      <p role="status" aria-atomic="true" class="sr-only">
        {{ loadingMetrics.length ? 'Consultando el clima…' : '' }}
      </p>
      <StatusMessage
        :class="{ 'mt-4': weatherMessage }"
        :message="weatherMessage"
        variant="error"
        :retryable="canRetryWeather"
        @retry="retryWeather"
      />
      <StatusMessage :class="{ 'mt-3': storageMessage }" :message="storageMessage" />
      <div class="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
        <UpdateControls class="w-full sm:w-auto" :loading="allLoading" @refresh="refreshAll" />
        <p class="inline-flex items-center gap-2 text-center text-sm text-soft">
          <Clock3 class="size-4 shrink-0" aria-hidden="true" />
          Actualización automática cada {{ weatherRefreshIntervalMinutes }} minutos
        </p>
      </div>
      <p class="mt-4 text-center text-sm text-soft">
        Datos meteorológicos de
        <a class="source-link" href="https://open-meteo.com/">Open-Meteo</a>
        <span aria-hidden="true"> · </span>
        <a class="source-link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </p>
    </section>
  </main>
</template>
