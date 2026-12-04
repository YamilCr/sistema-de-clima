import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useWeather } from '../src/composables/useWeather.js'
import { defaultCity, weatherRefreshIntervalMs } from '../src/config/weatherConfig.js'

function deferred() {
  let resolve
  const promise = new Promise((resolvePromise) => { resolve = resolvePromise })
  return { promise, resolve }
}

function weatherResult(city, { temp = 18, humidity = 50, wind = 20, time = '2026-11-28T04:00:00.000Z' } = {}) {
  const reading = (variable, valor, unidad) => ({
    ciudadId: city.id, variable, valor, unidad, obtenidaEn: time, fechaDato: time,
  })

  return {
    ciudadId: city.id,
    lecturas: {
      temperatura: reading('temperatura', temp, '°C'),
      humedad: humidity === null ? null : reading('humedad', humidity, '%'),
      viento: reading('viento', wind, 'km/h'),
    },
  }
}

describe('coordinación del clima actual', () => {
  let scope
  let loadWeather
  let weather

  beforeEach(() => {
    scope = effectScope()
    loadWeather = vi.fn()
    weather = scope.run(() => useWeather(loadWeather))
  })

  afterEach(() => {
    scope.stop()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('agrupa acciones simultáneas sin aplicar una variable que nadie solicitó', async () => {
    const pending = deferred()
    loadWeather.mockResolvedValueOnce(weatherResult(defaultCity)).mockReturnValueOnce(pending.promise)
    await weather.refreshAll()
    const originalHumidity = weather.readings.value.humedad

    const temperature = weather.refreshMetric('temperatura')
    const wind = weather.refreshMetric('viento')

    expect(wind).toBe(temperature)
    expect(loadWeather).toHaveBeenCalledTimes(2)
    expect(weather.loadingMetrics.value).toEqual(['temperatura', 'viento'])
    pending.resolve(weatherResult(defaultCity, { temp: 21, humidity: 65, wind: 17 }))
    await temperature

    expect(weather.readings.value.temperatura.valor).toBe(21)
    expect(weather.readings.value.viento.valor).toBe(17)
    expect(weather.readings.value.humedad).toBe(originalHumidity)
  })

  it('descarta respuestas anteriores aunque el transporte las entregue tras cambiar A → B → A', async () => {
    const otherCity = { ...defaultCity, id: 'geonames:3838583', nombre: 'Rosario' }
    const first = deferred()
    const second = deferred()
    const latest = deferred()
    loadWeather.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise).mockReturnValueOnce(latest.promise)

    const previousDefaultCity = weather.refreshAll()
    const previousOtherCity = weather.selectCity(otherCity)
    const currentDefaultCity = weather.selectCity(defaultCity)

    expect(loadWeather.mock.calls[0][1].signal.aborted).toBe(true)
    expect(loadWeather.mock.calls[1][1].signal.aborted).toBe(true)
    first.resolve(weatherResult(defaultCity, { temp: 40 }))
    second.resolve(weatherResult(otherCity, { temp: 37 }))
    await Promise.all([previousDefaultCity, previousOtherCity])

    expect(weather.readings.value).toEqual({})
    expect(weather.allLoading.value).toBe(true)
    latest.resolve(weatherResult(defaultCity))
    await currentDefaultCity

    expect(weather.readings.value.temperatura).toMatchObject({ ciudadId: defaultCity.id, valor: 18 })
  })

  it('conserva la fecha de la lectura anterior y reintenta solo la variable faltante', async () => {
    const retry = deferred()
    loadWeather
      .mockResolvedValueOnce(weatherResult(defaultCity))
      .mockResolvedValueOnce(weatherResult(defaultCity, { temp: 24, humidity: null, time: '2026-11-28T04:15:00.000Z' }))
      .mockReturnValueOnce(retry.promise)
    await weather.refreshAll()
    const previousHumidity = weather.readings.value.humedad
    await weather.refreshAll()

    expect(weather.weatherMessage.value).toBe('Algunos datos del clima no están disponibles.')
    expect(weather.readings.value.humedad).toBe(previousHumidity)
    const lastTemperature = weather.readings.value.temperatura
    const pending = weather.retryWeather()
    expect(weather.loadingMetrics.value).toEqual(['humedad'])
    expect(weather.isStale('humedad')).toBe(true)

    retry.resolve(weatherResult(defaultCity, { temp: 30, humidity: 70, time: '2026-11-28T04:20:00.000Z' }))
    await pending
    expect(weather.readings.value.temperatura).toBe(lastTemperature)
    expect(weather.readings.value.humedad).toMatchObject({ valor: 70, obtenidaEn: '2026-11-28T04:20:00.000Z' })
    expect(weather.canRetryWeather.value).toBe(false)
  })

  it('mide el plazo desde la acción general que se incorporó a una consulta individual', async () => {
    scope.stop()
    vi.useFakeTimers()
    vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false }))
    scope = effectScope()
    weather = scope.run(() => useWeather(loadWeather))
    const pending = deferred()
    loadWeather.mockResolvedValue(weatherResult(defaultCity)).mockReturnValueOnce(Promise.resolve(weatherResult(defaultCity)))
      .mockReturnValueOnce(pending.promise)

    await weather.refreshAll()
    await vi.advanceTimersByTimeAsync(60_000)
    const individual = weather.refreshMetric('viento')
    await vi.advanceTimersByTimeAsync(2_000)
    expect(weather.refreshAll()).toBe(individual)
    await vi.advanceTimersByTimeAsync(3_000)
    expect(weather.refreshAll()).toBe(individual)
    pending.resolve(weatherResult(defaultCity))
    await individual

    await vi.advanceTimersByTimeAsync(weatherRefreshIntervalMs - 3_001)
    expect(loadWeather).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(loadWeather).toHaveBeenCalledTimes(3)
  })
})
