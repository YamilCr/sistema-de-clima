import { weatherMetrics } from '../config/weatherMetrics.js'

function getStorage() {
  try {
    return globalThis.window?.localStorage ?? null
  } catch {
    return null
  }
}

function storageKey(ciudadId, variable) {
  return `myweather:v1:${ciudadId}:${variable}`
}

// El adaptador emite las fechas en el formato UTC canónico de Date.toISOString().
function isUtcTimestamp(value) {
  if (typeof value !== 'string') return false
  const timestamp = Date.parse(value)
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value
}

function isValidReading(reading, ciudadId, metric) {
  return reading != null
    && reading.ciudadId === ciudadId
    && reading.variable === metric.id
    && Number.isFinite(reading.valor)
    && reading.unidad === metric.unidad
    && isUtcTimestamp(reading.obtenidaEn)
    && (reading.fechaDato === null || isUtcTimestamp(reading.fechaDato))
}

function readReading(storage, key, ciudadId, metric) {
  const value = storage.getItem(key)
  if (value === null) return null

  let reading
  try {
    reading = JSON.parse(value)
  } catch {
    return null
  }
  return isValidReading(reading, ciudadId, metric) ? reading : null
}

/** Recupera las lecturas válidas de la ciudad aunque otras entradas fallen. */
export function loadCityWeather(ciudadId) {
  const lecturas = {}
  const storage = getStorage()
  if (!storage) return { lecturas, unavailable: true }

  let unavailable = false
  for (const metric of weatherMetrics) {
    try {
      const reading = readReading(storage, storageKey(ciudadId, metric.id), ciudadId, metric)
      if (reading) lecturas[metric.id] = reading
    } catch {
      unavailable = true
    }
  }
  return { lecturas, unavailable }
}

/** Guarda solo las lecturas válidas recibidas que sean más recientes que las guardadas. */
export function saveCityWeather(ciudadId, lecturas) {
  const storage = getStorage()
  if (!storage) return { unavailable: true }

  let unavailable = false
  for (const metric of weatherMetrics) {
    const reading = lecturas?.[metric.id]
    if (!isValidReading(reading, ciudadId, metric)) continue

    const key = storageKey(ciudadId, metric.id)
    try {
      const saved = readReading(storage, key, ciudadId, metric)
      if (!saved || Date.parse(reading.obtenidaEn) > Date.parse(saved.obtenidaEn)) {
        storage.setItem(key, JSON.stringify(reading))
      }
    } catch {
      unavailable = true
    }
  }
  return { unavailable }
}
