import { weatherMetrics } from '../config/weatherMetrics.js'
import { OpenMeteoError, requestOpenMeteoJson } from '../services/openMeteoClient.js'

const endpoint = 'https://api.open-meteo.com/v1/forecast'
const providerFields = {
  temperatura: 'temperature_2m',
  humedad: 'relative_humidity_2m',
  viento: 'wind_speed_10m',
}

function dateFromUnixSeconds(seconds) {
  if (!Number.isFinite(seconds)) return null
  const date = new Date(seconds * 1000)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** Convierte las condiciones actuales de una ciudad al modelo de lecturas de MyWeather. */
export async function getCurrentWeather(ciudad, { signal } = {}) {
  const { id, latitud, longitud } = ciudad ?? {}
  if (typeof id !== 'string' || !id.trim() || !Number.isFinite(latitud) || Math.abs(latitud) > 90
    || !Number.isFinite(longitud) || Math.abs(longitud) > 180) {
    throw new OpenMeteoError('invalid-input', 'La ciudad necesita una identidad y coordenadas válidas.')
  }

  const url = new URL(endpoint)
  url.search = new URLSearchParams({
    latitude: latitud,
    longitude: longitud,
    current: Object.values(providerFields).join(','),
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    timeformat: 'unixtime',
  }).toString()

  const payload = await requestOpenMeteoJson(url, { signal })
  const current = payload?.current
  if (payload?.error === true || !current || typeof current !== 'object' || Array.isArray(current)) {
    throw new OpenMeteoError('invalid-response', 'La respuesta de Open-Meteo no contiene las condiciones actuales.')
  }

  const obtenidaEn = new Date().toISOString()
  const fechaDato = dateFromUnixSeconds(current.time)
  const lecturas = Object.fromEntries(weatherMetrics.map(({ id: variable, unidad }) => {
    const field = providerFields[variable]
    const valor = current[field]
    const lectura = Number.isFinite(valor) && payload.current_units?.[field] === unidad
      ? { ciudadId: id, variable, valor, unidad, obtenidaEn, fechaDato }
      : null
    return [variable, lectura]
  }))

  return { ciudadId: id, lecturas }
}
