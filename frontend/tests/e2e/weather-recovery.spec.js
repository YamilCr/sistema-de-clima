import { expect, test } from '@playwright/test'
import { comodoroReadings, mockOpenMeteo, rosario } from './openMeteoFixtures.js'

const metrics = ['Temperatura', 'Humedad', 'Viento']
const initialDate = '2026-11-28T12:01:00.000Z'
const refreshDate = '2026-11-28T12:02:00.000Z'
const storageNotice = 'No se pudieron recuperar los datos guardados en este navegador.'

function weatherCard(page, metric) {
  return page.getByRole('article', { name: metric, exact: true })
}

function button(page, name) {
  return page.getByRole('button', { name, exact: true })
}

async function expectReadings(page, readings, dates) {
  for (const [index, metric] of metrics.entries()) {
    const card = weatherCard(page, metric)
    await expect(card.getByText(String(readings[index]), { exact: true })).toBeVisible()
    if (dates) await expect(card.locator('time')).toHaveAttribute('datetime', dates[index])
  }
}

async function expectNoReadings(page) {
  for (const metric of metrics) {
    const card = weatherCard(page, metric)
    await expect(card.getByText('No disponible', { exact: true })).toBeVisible()
    await expect(card.locator('time')).toHaveCount(0)
  }
}

test('recupera lecturas por variable después de recargar sin mezclar ciudades', async ({ page }) => {
  let weatherStatus = 200
  let response = comodoroReadings
  await mockOpenMeteo(page, {
    weather: (_url, respond) => respond(response, weatherStatus),
  })
  await page.clock.setFixedTime(new Date(initialDate))
  await page.goto('/')
  await expectReadings(page, comodoroReadings)

  response = [20, 61, 25]
  await page.clock.setFixedTime(new Date(refreshDate))
  await button(page, 'Actualizar temperatura').click()
  const recovered = [20, 58, 24]
  const originalDates = [refreshDate, initialDate, initialDate]
  await expectReadings(page, recovered, originalDates)

  weatherStatus = 503
  await page.reload()
  await expect(page.getByRole('alert')).toHaveText('No pudimos actualizar el clima.')
  await expectReadings(page, recovered, originalDates)
  await expect(page.getByText('Dato anterior', { exact: true })).toHaveCount(3)

  const search = page.getByRole('searchbox', { name: 'Buscar ciudad' })
  await search.fill(rosario.name)
  await search.press('Enter')
  await button(page, 'Rosario Santa Fe, Argentina').click()

  await expect(page.getByRole('heading', { name: rosario.name, level: 2 })).toBeVisible()
  await expectNoReadings(page)
  await expect(page.getByText('Dato anterior', { exact: true })).toHaveCount(0)
  await expect(button(page, 'Reintentar')).toBeEnabled()
})

test('continúa consultando con almacenamiento bloqueado y avisa si falta un dato anterior', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => { throw new DOMException('Almacenamiento bloqueado', 'SecurityError') },
    })
  })

  let weatherStatus = 200
  await mockOpenMeteo(page, {
    weather: (_url, respond) => respond(comodoroReadings, weatherStatus),
  })
  const notice = page.getByText(storageNotice)
  await page.goto('/')
  await expectReadings(page, comodoroReadings)
  await expect(notice).toHaveCount(0)

  weatherStatus = 503
  await button(page, 'Actualizar todo').click()
  await expect(page.getByText('Dato anterior', { exact: true })).toHaveCount(3)
  await expect(notice).toHaveCount(0)

  await page.reload()
  await expectNoReadings(page)
  await expect(notice).toBeVisible()

  weatherStatus = 200
  await button(page, 'Reintentar').click()
  await expectReadings(page, comodoroReadings)
  await expect(notice).toHaveCount(0)
})

test('actualiza las tres lecturas cuando vence el intervalo de cinco minutos', async ({ page }) => {
  const updatedReadings = [21, 60, 26]
  let calls = 0
  await mockOpenMeteo(page, {
    weather: (_url, respond) => respond(++calls === 1 ? comodoroReadings : updatedReadings),
  })
  await page.clock.install({ time: new Date(initialDate) })
  await page.goto('/')
  await expectReadings(page, comodoroReadings)
  await expect(page.getByText('Actualización automática cada 5 minutos', { exact: true })).toBeVisible()
  const currentTime = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(currentTime + 1_000)

  await page.clock.fastForward('04:30')
  expect(calls).toBe(1)
  await page.clock.fastForward('00:30')

  await expectReadings(page, updatedReadings)
  expect(calls).toBe(2)
})
