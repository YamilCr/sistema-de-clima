<script setup>
import { LoaderCircle, MapPin, Search } from '@lucide/vue'
import { computed, useId } from 'vue'
import { formatCityRegion } from '../utils/weatherFormat.js'

const props = defineProps({
  query: { type: String, required: true },
  results: { type: Array, default: () => [] },
  status: { type: String, default: 'idle' },
  message: { type: String, default: '' },
})

const emit = defineEmits(['update:query', 'search', 'select', 'retry'])

const inputId = useId()
const feedbackId = useId()

const options = computed(() => {
  const cities = props.results.map((city) => ({ city, region: formatCityRegion(city) }))
  const labels = new Map()
  for (const { city, region } of cities) {
    const label = `${city.nombre} ${region}`
    labels.set(label, (labels.get(label) ?? 0) + 1)
  }

  return cities.map(({ city, region }) => ({
    city,
    // Dos ubicaciones pueden compartir nombre, región y país en GeoNames.
    details: labels.get(`${city.nombre} ${region}`) > 1
      ? [region, `${city.latitud}°, ${city.longitud}°`].filter(Boolean).join(' · ')
      : region,
  }))
})

const feedback = computed(() => {
  if (props.status === 'loading') return 'Buscando ciudades…'
  if (props.status === 'results') {
    const count = props.results.length
    return count === 1 ? 'Una ciudad encontrada.' : `${count} ciudades encontradas.`
  }
  return props.message
})
</script>

<template>
  <section>
    <label :for="inputId" class="mb-2 block text-sm font-semibold text-ink">
      Buscar ciudad
    </label>

    <form
      class="panel flex items-center gap-1.5 rounded-2xl p-1.5 sm:gap-2"
      @submit.prevent="emit('search')"
    >
      <Search :size="19" class="ml-2 shrink-0 text-accent sm:ml-3" aria-hidden="true" />
      <input
        :id="inputId"
        :value="query"
        :aria-invalid="status === 'invalid' ? 'true' : undefined"
        :aria-describedby="status === 'invalid' ? feedbackId : undefined"
        type="search"
        name="city"
        autocomplete="off"
        spellcheck="false"
        placeholder="Ejemplo: Comodoro Rivadavia, Rada Tilly, Caleta Olivia"
        class="min-h-11 min-w-0 flex-1 rounded-lg bg-transparent px-2 text-base text-ink placeholder:text-soft"
        @input="emit('update:query', $event.target.value)"
      >
      <button type="submit" class="control-primary min-h-11 shrink-0 px-4 sm:px-6">Buscar</button>
    </form>

    <p
      :id="feedbackId"
      role="status"
      aria-atomic="true"
      :class="status === 'idle' || status === 'results' ? 'sr-only' : 'mt-2 flex items-center gap-2 text-sm text-soft'"
    >
      <LoaderCircle
        v-if="status === 'loading'"
        :size="16"
        class="shrink-0 motion-safe:animate-spin"
        aria-hidden="true"
      />
      {{ feedback }}
    </p>

    <button
      v-if="status === 'error'"
      type="button"
      class="control-secondary mt-3 min-h-11 px-4"
      @click="emit('retry')"
    >
      Reintentar búsqueda
    </button>

    <ul
      v-if="status === 'results' && results.length"
      aria-label="Ciudades encontradas"
      class="panel search-results mt-2 divide-y rounded-2xl p-1"
    >
      <li v-for="{ city, details } in options" :key="city.id">
        <button
          type="button"
          class="search-option flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left"
          @click="emit('select', city)"
        >
          <MapPin :size="18" class="shrink-0 text-accent" aria-hidden="true" />
          <span class="min-w-0 grow wrap-break-word">
            <span class="block font-medium text-ink">{{ city.nombre }}</span>
            <span v-if="details" class="block text-sm text-soft">
              {{ details }}
            </span>
          </span>
        </button>
      </li>
    </ul>
    <p v-if="status === 'results' && results.length" class="mt-2 text-right text-sm text-soft">
      Ubicaciones de <a class="source-link" href="https://www.geonames.org/">GeoNames</a>
      <span aria-hidden="true"> · </span>
      <a class="source-link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
    </p>
  </section>
</template>
