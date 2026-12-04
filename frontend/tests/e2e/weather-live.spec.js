import { expect, test } from '@playwright/test'
import { comodoroReadings, mockOpenMeteo, rosario, rosarioReadings } from './openMeteoFixtures.js'

const metrics = [
  { name: 'Temperatura', action: 'Actualizar temperatura', unit: '°C' },
  { name: 'Humedad', action: 'Actualizar humedad', unit: '%' },
  { name: 'Viento', action: 'Actualizar viento', unit: 'km/h' },
]
const updateActions = [...metrics.map(({ action }) => action), 'Actualizar todo']
const initialDate = '2026-11-28T12:01:00.000Z'

function weatherCard(page, { name }) {
  return page.getByRole('article', { name, exact: true })
}

function cityInput(page) {
  return page.getByRole('searchbox', { name: 'Buscar ciudad' })
}

function button(page, name) {
  return page.getByRole('button', { name, exact: true })
}

async function searchCity(page, query) {
  await cityInput(page).fill(query)
  await cityInput(page).press('Enter')
}

async function expectReadings(page, readings, dates) {
  for (const [index, metric] of metrics.entries()) {
    const card = weatherCard(page, metric)
    await expect(card.getByText(String(readings[index]), { exact: true })).toBeVisible()
    await expect(card.getByText(metric.unit, { exact: true })).toBeVisible()
    if (dates) await expect(card.locator('time')).toHaveAttribute('datetime', dates[index])
  }
}

test('valida la búsqueda con teclado y consulta la ciudad elegida', async ({ page }) => {
  const terms = []
  await mockOpenMeteo(page, {
    search(term, respond) {
      terms.push(term)
      return respond(term === rosario.name ? [rosario] : [])
    },
  })
  await page.goto('/')
  await expectReadings(page, comodoroReadings)

  await cityInput(page).focus()
  await page.keyboard.press('Tab')
  await expect(button(page, 'Buscar')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Ingresá una ciudad para buscar.', { exact: true })).toBeVisible()
  expect(terms).toEqual([])

  await searchCity(page, 'xyz-sin-coincidencias')
  await expect(page.getByText('No encontramos ciudades con ese nombre.', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Comodoro Rivadavia', level: 2 })).toBeVisible()

  await searchCity(page, rosario.name)
  const match = button(page, 'Rosario Santa Fe, Argentina')
  await expect(match).toBeVisible()
  await match.press('Enter')

  await expect(page.getByRole('heading', { name: 'Rosario', level: 2, exact: true })).toBeFocused()
  await expectReadings(page, rosarioReadings)
  expect(terms).toEqual(['xyz-sin-coincidencias', 'Rosario'])
})

test('cada botón individual cambia un valor y su fecha, y el general cambia los tres', async ({ page }) => {
  const responses = [comodoroReadings, [19, 60, 25], [20, 61, 26], [21, 62, 27], [22, 63, 28]]
  let requests = 0
  await mockOpenMeteo(page, {
    weather(_url, respond) {
      return respond(responses[requests++])
    },
  })
  await page.clock.setFixedTime(new Date(initialDate))
  await page.goto('/')

  const readings = [...comodoroReadings]
  const dates = metrics.map(() => initialDate)
  await expectReadings(page, readings, dates)
  const visualDates = await Promise.all(metrics.map((metric) => weatherCard(page, metric).locator('time').innerText()))

  for (const [index, metric] of metrics.entries()) {
    const time = `2026-11-28T12:01:${(index + 1) * 10}.000Z`
    await page.clock.setFixedTime(new Date(time))
    await button(page, metric.action).click()
    readings[index] = responses[index + 1][index]
    dates[index] = time
    await expectReadings(page, readings, dates)
    const updatedDates = await Promise.all(metrics.map((item) => weatherCard(page, item).locator('time').innerText()))
    expect(updatedDates[index]).not.toBe(visualDates[index])
    expect(updatedDates.filter((_, position) => position !== index))
      .toEqual(visualDates.filter((_, position) => position !== index))
    visualDates[index] = updatedDates[index]
  }

  const generalDate = '2026-11-28T12:05:00.000Z'
  await page.clock.setFixedTime(new Date(generalDate))
  await button(page, 'Actualizar todo').click()
  await expectReadings(page, responses[4], metrics.map(() => generalDate))
  expect(requests).toBe(5)
})

test('comparte una consulta pendiente entre dos actualizaciones individuales', async ({ page }) => {
  const pending = Promise.withResolvers()
  let requests = 0
  await mockOpenMeteo(page, {
    async weather(_url, respond) {
      requests += 1
      if (requests === 1) return respond(comodoroReadings)
      await pending.promise
      return respond([19, 61, 27])
    },
  })
  await page.clock.setFixedTime(new Date(initialDate))
  await page.goto('/')
  const updateDate = '2026-11-28T12:02:00.000Z'

  try {
    await expectReadings(page, comodoroReadings)
    await page.clock.setFixedTime(new Date(updateDate))
    await button(page, 'Actualizar temperatura').click()
    await button(page, 'Actualizar humedad').click()
    await expect(button(page, 'Actualizar temperatura')).toBeDisabled()
    await expect(button(page, 'Actualizar humedad')).toBeDisabled()
    await expect(cityInput(page)).toBeEnabled()
  } finally {
    pending.resolve()
  }

  await expectReadings(page, [19, 61, 24], [updateDate, updateDate, initialDate])
  expect(requests).toBe(2)
})

test('cancela el clima anterior cuando se elige otra ciudad durante la carga', async ({ page }) => {
  const pending = Promise.withResolvers()
  const initialRequested = Promise.withResolvers()
  await mockOpenMeteo(page, {
    async weather(url, respond) {
      if (Number(url.searchParams.get('latitude')) === rosario.latitude) return respond(rosarioReadings)

      initialRequested.resolve()
      await pending.promise
      return respond(comodoroReadings)
    },
  })

  await page.goto('/')
  try {
    await initialRequested.promise
    await expect(weatherCard(page, metrics[0]).getByText('Consultando…')).toBeVisible()
    await searchCity(page, rosario.name)

    const cancellation = page.waitForEvent('requestfailed', (request) => {
      const url = new URL(request.url())
      return url.origin === 'https://api.open-meteo.com'
        && Number(url.searchParams.get('latitude')) !== rosario.latitude
    })
    await button(page, 'Rosario Santa Fe, Argentina').click()
    await cancellation
    await expectReadings(page, rosarioReadings)
  } finally {
    pending.resolve()
  }

  await expect(page.getByRole('heading', { name: rosario.name, level: 2 })).toBeVisible()
  await expect(page.getByText('No pudimos actualizar el clima.')).toHaveCount(0)
})

test('permite repetir una búsqueda fallida sin cambiar la ciudad activa', async ({ page }) => {
  const terms = []
  await mockOpenMeteo(page, {
    search(term, respond) {
      terms.push(term)
      return terms.length === 1 ? respond([], 503) : respond([rosario])
    },
  })
  await page.goto('/')
  await searchCity(page, rosario.name)

  await expect(page.getByText('No pudimos buscar ciudades. Volvé a intentarlo.', { exact: true })).toBeVisible()
  await button(page, 'Reintentar búsqueda').click()

  await expect(button(page, 'Rosario Santa Fe, Argentina')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Comodoro Rivadavia', level: 2 })).toBeVisible()
  expect(terms).toEqual([rosario.name, rosario.name])
})

test('conserva la lectura anterior ante un fallo y reintenta la variable solicitada', async ({ page }) => {
  let requests = 0
  await mockOpenMeteo(page, {
    weather(_url, respond) {
      requests += 1
      if (requests === 1) return respond(comodoroReadings)
      if (requests === 2) return respond(undefined, 503)
      return respond([20, 61, 25])
    },
  })
  await page.clock.setFixedTime(new Date(initialDate))
  await page.goto('/')
  await expectReadings(page, comodoroReadings)

  await button(page, 'Actualizar temperatura').click()
  await expect(page.getByRole('alert')).toHaveText('No pudimos actualizar el clima.')
  const temperature = weatherCard(page, metrics[0])
  await expect(temperature.getByText('Dato anterior', { exact: true })).toBeVisible()
  await expect(temperature.locator('time')).toHaveAttribute('datetime', initialDate)

  const retryDate = '2026-11-28T12:03:00.000Z'
  await page.clock.setFixedTime(new Date(retryDate))
  await button(page, 'Reintentar').click()

  await expectReadings(page, [20, 58, 24], [retryDate, initialDate, initialDate])
  await expect(temperature.getByText('Dato anterior', { exact: true })).toHaveCount(0)
  await expect(page.getByText('No pudimos actualizar el clima.')).toHaveCount(0)
})

test('muestra una variable ausente y conserva un cero válido', async ({ page }) => {
  await mockOpenMeteo(page, { weather: (_url, respond) => respond([0, 58, null]) })
  await page.goto('/')

  const wind = weatherCard(page, metrics[2])
  await expect(wind.getByText('No disponible', { exact: true })).toBeVisible()
  await expect(wind.getByText('0', { exact: true })).toHaveCount(0)
  await expect(weatherCard(page, metrics[0]).getByText('0', { exact: true })).toBeVisible()
  await expect(weatherCard(page, metrics[1]).locator('time')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveText('Algunos datos del clima no están disponibles.')
})

test('adapta las tarjetas y los cuatro controles a 360 y 1920 píxeles', async ({ page }) => {
  await mockOpenMeteo(page)
  for (const width of [360, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')

    await expect(cityInput(page)).toBeVisible()
    for (const action of updateActions) {
      await expect(button(page, action)).toBeVisible()
      await expect(button(page, action)).toBeEnabled()
    }

    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(documentWidth).toBeLessThanOrEqual(width)

    const [temperature, humidity, wind] = await Promise.all(
      metrics.map((metric) => weatherCard(page, metric).boundingBox()),
    )
    if (width === 360) {
      expect(humidity.y).toBeGreaterThan(temperature.y)
      expect(wind.y).toBeGreaterThan(humidity.y)
    } else {
      expect(humidity.y).toBeCloseTo(temperature.y)
      expect(wind.y).toBeCloseTo(humidity.y)
      expect(wind.x).toBeGreaterThan(humidity.x)
    }
  }
})
