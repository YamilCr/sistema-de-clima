import assert from 'node:assert/strict'
import { getCurrentWeather } from '../src/adapters/openMeteoAdapter.js'
import { defaultCity } from '../src/config/weatherConfig.js'
import { weatherMetrics } from '../src/config/weatherMetrics.js'
import { searchCities } from '../src/services/geocodingService.js'

try {
  const matches = await searchCities(defaultCity.nombre)
  const city = matches.find(({ id }) => id === defaultCity.id)
  assert.ok(city, 'La búsqueda debe devolver la ciudad inicial con el mismo identificador.')
  console.log(`Búsqueda: ${city.nombre}, ${city.region}, ${city.pais} (${city.id}).`)

  const { ciudadId, lecturas } = await getCurrentWeather(city)
  assert.equal(ciudadId, defaultCity.id)

  for (const { id, etiqueta, unidad } of weatherMetrics) {
    const reading = lecturas[id]
    assert.ok(reading, `${etiqueta} debe incluir una lectura válida.`)
    assert.equal(reading.unidad, unidad)
    console.log(`${etiqueta}: ${reading.valor} ${unidad} (dato: ${reading.fechaDato ?? 'sin fecha'}).`)
  }
} catch (error) {
  console.error(`${error.code ?? error.name}: ${error.message}`)
  if (error.cause) console.error(error.cause.cause?.message ?? error.cause.message)
  process.exitCode = 1
}
