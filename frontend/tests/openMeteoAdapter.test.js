import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCurrentWeather } from '../src/adapters/openMeteoAdapter.js'

const ciudad = {
  id: 'geonames:3860443',
  nombre: 'Comodoro Rivadavia',
  latitud: -45.86256,
  longitud: -67.494,
}
const currentUnits = {
  time: 'unixtime',
  temperature_2m: '°C',
  relative_humidity_2m: '%',
  wind_speed_10m: 'km/h',
}

function mockWeatherResponse(current, units = currentUnits) {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ current, current_units: units }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('adaptador meteorológico de Open-Meteo', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('solicita las condiciones actuales y entrega lecturas con fechas separadas', async () => {
    const obtainedAt = '2026-11-28T15:18:32.000Z'
    const dataAt = '2026-11-28T15:15:00.000Z'
    vi.useFakeTimers()
    vi.setSystemTime(new Date(obtainedAt))
    const fetchMock = mockWeatherResponse({
      time: Date.parse(dataAt) / 1000,
      temperature_2m: -2.4,
      relative_humidity_2m: 58,
      wind_speed_10m: 27.5,
    })

    const result = await getCurrentWeather(ciudad)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [input] = fetchMock.mock.calls[0]
    const url = new URL(input instanceof Request ? input.url : input)
    expect(url.origin).toBe('https://api.open-meteo.com')
    expect(url.pathname).toBe('/v1/forecast')
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      latitude: String(ciudad.latitud),
      longitude: String(ciudad.longitud),
      timeformat: 'unixtime',
      temperature_unit: 'celsius',
      wind_speed_unit: 'kmh',
    })
    expect(url.searchParams.get('current').split(',').sort()).toEqual([
      'relative_humidity_2m', 'temperature_2m', 'wind_speed_10m',
    ])
    expect(result).toEqual({
      ciudadId: ciudad.id,
      lecturas: {
        temperatura: { ciudadId: ciudad.id, variable: 'temperatura', valor: -2.4, unidad: '°C', obtenidaEn: obtainedAt, fechaDato: dataAt },
        humedad: { ciudadId: ciudad.id, variable: 'humedad', valor: 58, unidad: '%', obtenidaEn: obtainedAt, fechaDato: dataAt },
        viento: { ciudadId: ciudad.id, variable: 'viento', valor: 27.5, unidad: 'km/h', obtenidaEn: obtainedAt, fechaDato: dataAt },
      },
    })
  })

  it('conserva el cero y representa como ausentes los valores inválidos o no enviados', async () => {
    mockWeatherResponse({ temperature_2m: 0, relative_humidity_2m: '58', wind_speed_10m: 8 }, {
      ...currentUnits,
      wind_speed_10m: 'm/s',
    })

    const { lecturas } = await getCurrentWeather(ciudad)

    expect(lecturas.temperatura).toMatchObject({ valor: 0, unidad: '°C', fechaDato: null })
    expect(lecturas.humedad).toBeNull()
    expect(lecturas.viento).toBeNull()
  })

  it('distingue un cuerpo ilegible o inválido de una respuesta parcial', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(Response.json({ current: [] }))
      .mockResolvedValueOnce(new Response('Respuesta sin JSON')))

    await expect(getCurrentWeather(ciudad)).rejects.toMatchObject({ code: 'invalid-response' })
    await expect(getCurrentWeather(ciudad)).rejects.toMatchObject({ code: 'invalid-response' })
  })

  it('distingue un error HTTP de un fallo de red', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValueOnce(new TypeError('Servicio inaccesible'))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getCurrentWeather(ciudad)).rejects.toMatchObject({ code: 'http' })
    await expect(getCurrentWeather(ciudad)).rejects.toMatchObject({ code: 'network' })
  })

  it('aplica el límite de diez segundos aunque ya hayan llegado las cabeceras', async () => {
    vi.useFakeTimers()
    const json = vi.fn(() => new Promise(() => {}))
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json })
    vi.stubGlobal('fetch', fetchMock)
    const result = getCurrentWeather(ciudad)
    const outcome = expect(result).rejects.toMatchObject({ code: 'timeout' })

    await vi.advanceTimersByTimeAsync(9_999)
    expect(json).toHaveBeenCalledOnce()
    const [, { signal }] = fetchMock.mock.calls[0]
    expect(signal.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(1)

    await outcome
    expect(signal.aborted).toBe(true)
  })

  it('distingue la cancelación deliberada de un fallo de consulta', async () => {
    const controller = new AbortController()
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => new Promise(() => {})))
    const result = getCurrentWeather(ciudad, { signal: controller.signal })
    const outcome = expect(result).rejects.toMatchObject({ code: 'aborted' })

    controller.abort()

    await outcome
  })
})
