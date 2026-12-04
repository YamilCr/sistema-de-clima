import { expect, test } from '@playwright/test'
import { weatherRequestTimeoutMs } from '../../src/config/weatherConfig.js'
import { comodoroReadings, mockOpenMeteo, rosario } from './openMeteoFixtures.js'

const otherRosario = {
  id: 2000001,
  name: 'Rosario',
  latitude: -34.313,
  longitude: -57.350,
  admin1: 'Colonia',
  country: 'Uruguay',
}
const sameRegionRosario = { ...rosario, id: 2000002, latitude: -33.01, longitude: -60.8 }

function searchBox(page) {
  return page.getByRole('searchbox', { name: 'Buscar ciudad' })
}

function temperatureCard(page) {
  return page.getByRole('article', { name: 'Temperatura', exact: true })
}

async function submitSearch(page, term) {
  await searchBox(page).fill(term)
  await searchBox(page).press('Enter')
}

test('CA-02 distingue ciudades homónimas y consulta las coordenadas elegidas', async ({ page }) => {
  const chosenCoordinates = []
  await mockOpenMeteo(page, {
    search: (term, respond) => respond(term === 'Rosario' ? [rosario, otherRosario, sameRegionRosario] : []),
    weather(url, respond) {
      const latitude = Number(url.searchParams.get('latitude'))
      const longitude = Number(url.searchParams.get('longitude'))
      chosenCoordinates.push([latitude, longitude])
      return respond(latitude === sameRegionRosario.latitude ? [12, 63, 27] : comodoroReadings)
    },
  })
  await page.goto('/')
  await expect(temperatureCard(page).getByText('18', { exact: true })).toBeVisible()
  await submitSearch(page, 'Rosario')

  const options = page.getByRole('list', { name: 'Ciudades encontradas' })
  const argentine = options.getByRole('button', { name: `Rosario Santa Fe, Argentina · ${rosario.latitude}°, ${rosario.longitude}°`, exact: true })
  const uruguayan = options.getByRole('button', { name: 'Rosario Colonia, Uruguay', exact: true })
  const otherArgentine = options.getByRole('button', { name: `Rosario Santa Fe, Argentina · ${sameRegionRosario.latitude}°, ${sameRegionRosario.longitude}°`, exact: true })
  await expect(options.getByRole('button')).toHaveCount(3)
  await expect(argentine).toBeVisible()
  await expect(uruguayan).toBeVisible()
  await otherArgentine.click()

  await expect(page.getByRole('region', { name: 'Rosario', exact: true })).toContainText('Santa Fe, Argentina')
  await expect(temperatureCard(page).getByText('12', { exact: true })).toBeVisible()
  expect(chosenCoordinates).toHaveLength(2)
  expect(chosenCoordinates[1]).toEqual([sameRegionRosario.latitude, sameRegionRosario.longitude])
})

test('CA-06 muestra la carga y el buscador responde hasta agotar el plazo y reintentar', async ({ page }) => {
  const pausedResponse = Promise.withResolvers()
  let weatherRequests = 0
  await mockOpenMeteo(page, {
    async weather(_url, respond) {
      weatherRequests += 1
      if (weatherRequests === 1) await pausedResponse.promise
      return respond(comodoroReadings)
    },
  })

  const start = new Date('2026-11-28T12:00:00.000Z')
  await page.clock.install({ time: start })
  await page.clock.pauseAt(new Date(start.getTime() + 60_000))

  try {
    await page.goto('/')
    await expect(temperatureCard(page).getByText('Consultando…', { exact: true })).toBeVisible()
    await expect(searchBox(page)).toBeEnabled()
    await submitSearch(page, 'Rosario')
    await expect(page.getByRole('button', { name: 'Rosario Santa Fe, Argentina', exact: true })).toBeVisible()

    await page.clock.runFor(weatherRequestTimeoutMs - 1)
    await expect(temperatureCard(page).getByText('Consultando…', { exact: true })).toBeVisible()
    await page.clock.runFor(1)
    await expect(page.getByRole('alert')).toHaveText('La consulta del clima tardó demasiado.')
    await expect(temperatureCard(page).getByText('No disponible', { exact: true })).toBeVisible()
    expect(weatherRequests).toBe(1)

    await page.clock.resume()
    await page.getByRole('button', { name: 'Reintentar', exact: true }).click()
    await expect(temperatureCard(page).getByText('18', { exact: true })).toBeVisible()
    await expect(page.getByRole('alert')).toBeEmpty()
    expect(weatherRequests).toBe(2)
  } finally {
    pausedResponse.resolve()
  }
})

test('CA-13 rechaza espacios en la búsqueda sin consultar geocodificación ni cambiar la ciudad', async ({ page }) => {
  const terms = []
  await mockOpenMeteo(page, {
    search(term, respond) {
      terms.push(term)
      return respond(term === 'Rosario' ? [rosario] : [])
    },
  })
  await page.goto('/')
  await expect(temperatureCard(page).getByText('18', { exact: true })).toBeVisible()
  await submitSearch(page, '   ')

  await expect(page.getByText('Ingresá una ciudad para buscar.', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Comodoro Rivadavia', level: 2 })).toBeVisible()
  await expect(temperatureCard(page).getByText('18', { exact: true })).toBeVisible()

  // La siguiente búsqueda válida confirma que el interceptor estaba activo.
  await submitSearch(page, 'Rosario')
  await expect(page.getByRole('list', { name: 'Ciudades encontradas' })).toBeVisible()
  expect(terms).toEqual(['Rosario'])
})
