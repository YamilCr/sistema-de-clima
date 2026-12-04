import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadCityWeather, saveCityWeather } from '../src/storage/weatherStorage.js'

const cityA = 'geonames:3860443'
const cityB = 'geonames:3838583'
const firstDate = '2026-11-28T04:00:00.000Z'
const secondDate = '2026-11-28T04:05:00.000Z'

function reading(ciudadId, variable, valor, unidad, obtenidaEn = firstDate) {
  return { ciudadId, variable, valor, unidad, obtenidaEn, fechaDato: null }
}

function installStorage() {
  const items = new Map()
  const storage = {
    getItem: vi.fn((key) => items.get(key) ?? null),
    setItem: vi.fn((key, value) => items.set(key, value)),
  }
  vi.stubGlobal('window', { localStorage: storage })
  return { items, storage }
}

describe('almacenamiento de lecturas', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('separa las ciudades y actualiza solo las variables recibidas', () => {
    const { items } = installStorage()
    const humidityA = reading(cityA, 'humedad', 50, '%')
    const temperatureA = reading(cityA, 'temperatura', 18, '°C')
    const temperatureB = reading(cityB, 'temperatura', 28, '°C')
    const refreshed = reading(cityA, 'temperatura', 20, '°C', secondDate)

    saveCityWeather(cityA, { temperatura: temperatureA, humedad: humidityA })
    saveCityWeather(cityB, { temperatura: temperatureB })
    expect(saveCityWeather(cityA, { temperatura: refreshed })).toEqual({ unavailable: false })

    expect(loadCityWeather(cityA)).toEqual({ lecturas: { temperatura: refreshed, humedad: humidityA }, unavailable: false })
    expect(loadCityWeather(cityB)).toEqual({ lecturas: { temperatura: temperatureB }, unavailable: false })
    expect(items.size).toBe(3)
  })

  it('ignora entradas corruptas sin perder una lectura válida de cero', () => {
    const { items } = installStorage()
    const zero = reading(cityA, 'temperatura', 0, '°C')
    items.set(`myweather:v1:${cityA}:temperatura`, JSON.stringify(zero))
    items.set(`myweather:v1:${cityA}:humedad`, '{')
    items.set(`myweather:v1:${cityA}:viento`, JSON.stringify(reading(cityB, 'viento', 22, 'km/h')))

    expect(loadCityWeather(cityA)).toEqual({ lecturas: { temperatura: zero }, unavailable: false })
  })

  it('protege una lectura reciente y descarta lecturas con unidades o fechas inválidas', () => {
    installStorage()
    const newest = reading(cityA, 'temperatura', 17, '°C', secondDate)
    saveCityWeather(cityA, { temperatura: newest })

    saveCityWeather(cityA, {
      temperatura: reading(cityA, 'temperatura', 1, '°C'),
      humedad: reading(cityA, 'humedad', 50, '°C'),
      viento: reading(cityA, 'viento', 12, 'km/h', '2026-02-30T04:00:00.000Z'),
    })

    expect(loadCityWeather(cityA)).toEqual({ lecturas: { temperatura: newest }, unavailable: false })
  })

  it('devuelve un resultado seguro si el navegador bloquea localStorage', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw new Error('Almacenamiento bloqueado')
      },
    })

    expect(loadCityWeather(cityA)).toEqual({ lecturas: {}, unavailable: true })
    expect(saveCityWeather(cityA, { temperatura: reading(cityA, 'temperatura', 10, '°C') }))
      .toEqual({ unavailable: true })
  })

  it('conserva los éxitos parciales si falla una lectura o escritura', () => {
    const { items, storage } = installStorage()
    const temperature = reading(cityA, 'temperatura', 18, '°C')
    const humidity = reading(cityA, 'humedad', 45, '%')
    storage.setItem.mockImplementationOnce(() => { throw new Error('Cuota agotada') })

    expect(saveCityWeather(cityA, { temperatura: temperature, humedad: humidity })).toEqual({ unavailable: true })
    expect(items.has(`myweather:v1:${cityA}:temperatura`)).toBe(false)
    storage.getItem.mockImplementationOnce(() => { throw new Error('Fallo de lectura') })

    expect(loadCityWeather(cityA)).toEqual({ lecturas: { humedad: humidity }, unavailable: true })
  })
})
