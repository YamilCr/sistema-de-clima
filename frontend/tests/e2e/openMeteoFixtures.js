export const rosario = {
  id: 3838583,
  name: 'Rosario',
  latitude: -32.94682,
  longitude: -60.63932,
  admin1: 'Santa Fe',
  country: 'Argentina',
  timezone: 'America/Argentina/Cordoba',
}

export const rosarioReadings = [22, 64, 15]
export const comodoroReadings = [18, 58, 24]

export function forecastBody([temperature, humidity, wind] = comodoroReadings) {
  return {
    current: {
      time: Date.parse('2026-11-28T12:00:00Z') / 1000,
      temperature_2m: temperature,
      relative_humidity_2m: humidity,
      wind_speed_10m: wind,
    },
    current_units: {
      time: 'unixtime',
      temperature_2m: '°C',
      relative_humidity_2m: '%',
      wind_speed_10m: 'km/h',
    },
  }
}

function fulfillJson(route, json, status = 200) {
  return route.fulfill({
    status,
    json,
    headers: { 'access-control-allow-origin': '*' },
  })
}

/** Simula los dos servicios HTTP y mantiene intacto el recorrido por los adaptadores reales. */
export async function mockOpenMeteo(page, { search, weather } = {}) {
  await page.route('https://geocoding-api.open-meteo.com/**', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname !== '/v1/search') return route.abort()

    const term = url.searchParams.get('name')
    const respond = (results, status) => fulfillJson(route, { results }, status)
    if (search) return search(term, respond)
    return respond(term === rosario.name ? [rosario] : [])
  })

  await page.route('https://api.open-meteo.com/**', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname !== '/v1/forecast') return route.abort()

    const respond = (readings, status) => fulfillJson(route, forecastBody(readings), status)
    if (weather) return weather(url, respond)

    const isRosario = Number(url.searchParams.get('latitude')) === rosario.latitude
    return respond(isRosario ? rosarioReadings : comodoroReadings)
  })
}
