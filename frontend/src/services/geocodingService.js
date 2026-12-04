import { OpenMeteoError, requestOpenMeteoJson } from './openMeteoClient.js'

const geocodingUrl = 'https://geocoding-api.open-meteo.com/v1/search'

function optionalText(value) {
  return typeof value === 'string' ? value.trim() || null : null
}

function normalizeCity(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null

  const { id, name, latitude, longitude, admin1, country, timezone } = entry
  const nombre = optionalText(name)
  if (!Number.isSafeInteger(id) || id <= 0 || !nombre) return null
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90) return null
  if (!Number.isFinite(longitude) || Math.abs(longitude) > 180) return null

  return {
    id: `geonames:${id}`,
    nombre,
    region: optionalText(admin1),
    pais: optionalText(country),
    latitud: latitude,
    longitud: longitude,
    zonaHoraria: optionalText(timezone),
  }
}

/** Busca coincidencias y convierte cada resultado al contrato Ciudad de MyWeather. */
export async function searchCities(texto, { signal } = {}) {
  if (typeof texto !== 'string') {
    throw new OpenMeteoError('invalid-input', 'La búsqueda necesita un nombre de ciudad.')
  }

  const name = texto.trim()
  if (!name) return []

  const url = new URL(geocodingUrl)
  url.search = new URLSearchParams({ name, language: 'es' })
  const response = await requestOpenMeteoJson(url, { signal })

  if (!response || typeof response !== 'object' || Array.isArray(response) || response.error === true) {
    throw new OpenMeteoError('invalid-response', 'La búsqueda devolvió una respuesta inválida.')
  }

  // Open-Meteo puede omitir results cuando la búsqueda no tiene coincidencias.
  const { results = [] } = response
  if (!Array.isArray(results)) {
    throw new OpenMeteoError('invalid-response', 'La búsqueda devolvió una lista de ciudades inválida.')
  }

  const cities = new Map()
  for (const entry of results) {
    const city = normalizeCity(entry)
    if (city && !cities.has(city.id)) cities.set(city.id, city)
  }

  if (results.length > 0 && cities.size === 0) {
    throw new OpenMeteoError('invalid-response', 'La búsqueda no devolvió ninguna ciudad válida.')
  }

  return [...cities.values()]
}
