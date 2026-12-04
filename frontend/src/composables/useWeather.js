import { computed, onScopeDispose, ref } from 'vue'
import { getCurrentWeather } from '../adapters/openMeteoAdapter.js'
import { defaultCity } from '../config/weatherConfig.js'
import { weatherMetrics } from '../config/weatherMetrics.js'
import { loadCityWeather, saveCityWeather } from '../storage/weatherStorage.js'
import { useWeatherRefresh } from './useWeatherRefresh.js'

const allMetrics = weatherMetrics.map(({ id }) => id)

/** Coordina las consultas meteorológicas y conserva las lecturas de la ciudad activa. */
export function useWeather(loadWeather = getCurrentWeather) {
  const city = ref(defaultCity)
  const readings = ref({})
  const loadingMetrics = ref([])
  const issues = ref(new Map())
  let activeRequest = null
  const { markGeneralUpdate } = useWeatherRefresh(refreshAll)

  const retryableMetrics = computed(() => (
    [...issues.value.keys()].filter((metric) => !loadingMetrics.value.includes(metric))
  ))

  const weatherMessage = computed(() => {
    const errors = retryableMetrics.value.map((metric) => issues.value.get(metric).code)
    if (!errors.length) return ''
    if (errors.includes('timeout')) return 'La consulta del clima tardó demasiado.'
    if (errors.some((code) => code !== 'missing')) return 'No pudimos actualizar el clima.'
    if (errors.length === allMetrics.length) return 'No hay datos del clima disponibles.'
    return 'Algunos datos del clima no están disponibles.'
  })

  const storageMessage = computed(() => retryableMetrics.value.some((metric) => (
    issues.value.get(metric).storageUnavailable
  )) ? 'No se pudieron recuperar los datos guardados en este navegador.' : '')

  function cancelWeather() {
    const request = activeRequest
    activeRequest = null
    request?.controller.abort()
  }

  function selectCity(nextCity) {
    if (nextCity.id !== city.value.id) {
      cancelWeather()
      city.value = nextCity
      readings.value = {}
      issues.value.clear()
    }
    return refreshAll()
  }

  function recoverReadings(cityId, metrics, code) {
    if (!metrics.length) return
    const { lecturas, unavailable } = loadCityWeather(cityId)

    for (const metric of metrics) {
      const saved = lecturas[metric]
      const current = readings.value[metric]
      if (saved && (!current || Date.parse(saved.obtenidaEn) > Date.parse(current.obtenidaEn))) {
        readings.value[metric] = saved
      }
      issues.value.set(metric, { code, storageUnavailable: unavailable && !readings.value[metric] })
    }
  }

  async function runRequest(request, requestedCity) {
    try {
      const { lecturas } = await loadWeather(requestedCity, { signal: request.controller.signal })

      // Comparar la solicitud protege incluso un cambio rápido A → B → A.
      if (activeRequest !== request) return
      const received = {}
      const missing = []
      for (const metric of request.metrics) {
        const reading = lecturas[metric]
        if (reading) {
          readings.value[metric] = reading
          received[metric] = reading
          issues.value.delete(metric)
        } else {
          missing.push(metric)
        }
      }
      if (Object.keys(received).length) saveCityWeather(requestedCity.id, received)
      recoverReadings(requestedCity.id, missing, 'missing')
    } catch (error) {
      if (activeRequest !== request || error?.code === 'aborted') return
      recoverReadings(requestedCity.id, [...request.metrics], error?.code ?? 'network')
    } finally {
      if (activeRequest === request) {
        activeRequest = null
        loadingMetrics.value = []
      }
    }
  }

  /** Las acciones pendientes amplían el conjunto de variables de una sola consulta. */
  function refresh(metrics, { general = false } = {}) {
    const request = activeRequest ?? { metrics: new Set(), controller: new AbortController(), general: false }
    activeRequest = request
    for (const metric of metrics) request.metrics.add(metric)
    loadingMetrics.value = [...request.metrics]

    if (general && !request.general) {
      request.general = true
      markGeneralUpdate()
    }
    request.promise ??= runRequest(request, city.value)
    return request.promise
  }

  function refreshAll() {
    return refresh(allMetrics, { general: true })
  }

  function retryWeather() {
    const metrics = retryableMetrics.value
    if (metrics.length === allMetrics.length) return refreshAll()
    if (metrics.length) return refresh(metrics)
  }

  onScopeDispose(cancelWeather)

  return {
    city,
    readings,
    loadingMetrics,
    weatherMessage,
    storageMessage,
    allLoading: computed(() => loadingMetrics.value.length === allMetrics.length),
    canRetryWeather: computed(() => retryableMetrics.value.length > 0),
    selectCity,
    isStale: (metric) => Boolean(readings.value[metric]) && issues.value.has(metric),
    refreshMetric: (metric) => refresh([metric]),
    refreshAll,
    retryWeather,
  }
}
