import { devices, expect, test } from '@playwright/test'
import { comodoroReadings, mockOpenMeteo, rosario, rosarioReadings } from './openMeteoFixtures.js'

test('permite buscar, elegir y actualizar con un dispositivo táctil emulado', async ({ browser, browserName, baseURL }) => {
  const profile = browserName === 'webkit' ? devices['iPhone 13'] : devices['Pixel 7']
  const { defaultBrowserType: _engine, ...deviceOptions } = profile
  const context = await browser.newContext({ ...deviceOptions, baseURL, locale: 'es-AR' })

  try {
    const page = await context.newPage()
    const updatedReadings = [24, 60, 17]
    let rosarioRequests = 0
    await mockOpenMeteo(page, {
      weather: (url, respond) => {
        if (Number(url.searchParams.get('latitude')) !== rosario.latitude) return respond(comodoroReadings)
        return respond(++rosarioRequests === 1 ? rosarioReadings : updatedReadings)
      },
    })

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Comodoro Rivadavia', level: 2 })).toBeVisible()
    const temperature = page.getByRole('article', { name: 'Temperatura' })
    await expect(temperature.getByText('18', { exact: true })).toBeVisible()

    const search = page.getByRole('searchbox', { name: 'Buscar ciudad' })
    await search.tap()
    await search.fill(rosario.name)
    await page.getByRole('button', { name: 'Buscar', exact: true }).tap()
    await page.getByRole('button', { name: 'Rosario Santa Fe, Argentina', exact: true }).tap()
    await expect(page.getByRole('heading', { name: 'Rosario', level: 2 })).toBeVisible()
    await expect(temperature.getByText('22', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: 'Actualizar todo', exact: true }).tap()
    for (const [index, name] of ['Temperatura', 'Humedad', 'Viento'].entries()) {
      const card = page.getByRole('article', { name })
      await expect(card.getByText(String(updatedReadings[index]), { exact: true })).toBeVisible()
    }
    expect(rosarioRequests).toBe(2)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(profile.viewport.width)
    test.info().annotations.push({ type: 'entorno', description: `${browserName} ${browser.version()} · ${browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'} emulado` })
  } finally {
    await context.close()
  }
})
