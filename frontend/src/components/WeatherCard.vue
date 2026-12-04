<script setup>
import { computed } from 'vue'
import { Droplets, LoaderCircle, RefreshCw, Thermometer, Wind } from '@lucide/vue'
import { formatReadingDate, formatReadingValue } from '../utils/weatherFormat.js'

const props = defineProps({
  metric: { type: Object, required: true },
  lectura: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  stale: { type: Boolean, default: false },
})

const emit = defineEmits(['refresh'])

const icons = {
  temperatura: Thermometer,
  humedad: Droplets,
  viento: Wind,
}

const refreshLabel = computed(() => `Actualizar ${props.metric.accion}`)
</script>

<template>
  <article class="panel metric-card flex min-w-0 flex-col rounded-2xl p-4 sm:p-5" :aria-label="metric.etiqueta">
    <div class="flex items-center justify-between gap-3">
      <div class="metric-icon grid size-11 shrink-0 place-items-center rounded-xl">
        <component :is="icons[metric.id]" class="size-5" aria-hidden="true" />
      </div>
      <button
        type="button"
        class="control-secondary inline-flex min-h-11 shrink-0 items-center gap-2 px-3 text-sm"
        :aria-label="refreshLabel"
        :title="refreshLabel"
        :aria-disabled="loading"
        @click="!loading && emit('refresh', metric.id)"
      >
        <LoaderCircle v-if="loading" class="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <RefreshCw v-else class="size-4" aria-hidden="true" />
        Actualizar
      </button>
    </div>

    <h3 class="mt-4 text-base font-medium text-soft">{{ metric.etiqueta }}</h3>
    <!-- Durante la consulta puede seguir visible la última lectura de la ciudad. -->
    <p v-if="lectura" class="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-ink tabular-nums">
      <span class="text-4xl leading-none font-semibold tracking-tight">{{ formatReadingValue(lectura.valor) }}</span>
      <span class="text-lg font-medium text-soft">{{ lectura.unidad }}</span>
    </p>
    <p v-else class="mt-1 text-xl leading-10 font-semibold text-ink">
      {{ loading ? 'Consultando…' : 'No disponible' }}
    </p>

    <div class="mt-3 flex min-h-7 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-soft">
      <span v-if="loading && lectura">Consultando…</span>
      <span v-if="stale" class="stale-badge rounded-md px-2 py-0.5">
        Dato anterior
      </span>
      <span v-if="lectura">
        Consultado <time :datetime="lectura.obtenidaEn">{{ formatReadingDate(lectura.obtenidaEn) }}</time>
      </span>
    </div>
  </article>
</template>
