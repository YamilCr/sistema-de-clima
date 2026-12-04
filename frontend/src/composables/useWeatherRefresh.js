import { onScopeDispose } from 'vue'
import { weatherRefreshIntervalMs } from '../config/weatherConfig.js'

/** Programa la actualización general desde el último inicio registrado. */
export function useWeatherRefresh(refreshAll) {
  const page = globalThis.document
  let nextUpdateAt = null
  let timerId
  let disposed = false

  function synchronize() {
    clearTimeout(timerId)
    if (disposed || !page || page.hidden || nextUpdateAt === null) return

    const now = Date.now()
    const remaining = nextUpdateAt - now
    if (remaining > 0) {
      timerId = setTimeout(synchronize, remaining)
      return
    }

    // Deja un próximo intento si la acción vence durante una consulta general pendiente.
    nextUpdateAt = now + weatherRefreshIntervalMs
    timerId = setTimeout(synchronize, weatherRefreshIntervalMs)
    refreshAll()
  }

  function markGeneralUpdate() {
    if (disposed) return
    nextUpdateAt = Date.now() + weatherRefreshIntervalMs
    synchronize()
  }

  page?.addEventListener('visibilitychange', synchronize)
  onScopeDispose(() => {
    disposed = true
    clearTimeout(timerId)
    page?.removeEventListener('visibilitychange', synchronize)
  })

  return { markGeneralUpdate }
}
