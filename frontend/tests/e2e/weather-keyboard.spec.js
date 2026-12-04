import { expect, test } from '@playwright/test'
import { comodoroReadings, mockOpenMeteo, rosarioReadings } from './openMeteoFixtures.js'

const updateActions = ['Actualizar temperatura', 'Actualizar humedad', 'Actualizar viento', 'Actualizar todo']

async function tabTo(page, control) {
  await page.keyboard.press('Tab')
  await expect(control).toBeFocused()
  await expect(control).toHaveCSS('outline-style', 'solid')
  await expect(control).toHaveCSS('outline-width', '2px')
}

for (const width of [360, 1920]) {
  test(`permite buscar y actualizar con teclado y foco visible a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const requests = []
    await mockOpenMeteo(page, {
      async weather(_url, respond) {
        const request = Promise.withResolvers()
        requests.push(request)
        const readings = await request.promise
        return respond(readings)
      },
    })

    const cityInput = page.getByRole('searchbox', { name: 'Buscar ciudad' })
    const findButton = page.getByRole('button', { name: 'Buscar', exact: true })
    const rosarioOption = page.getByRole('button', { name: 'Rosario Santa Fe, Argentina', exact: true })
    const activeCity = page.getByRole('heading', { name: 'Rosario', exact: true, level: 2 })

    await page.goto('/')

    try {
      await expect.poll(() => requests.length).toBe(1)
      requests[0].resolve(comodoroReadings)

      await tabTo(page, page.getByRole('button', { name: /^Activar tema/ }))
      await tabTo(page, cityInput)
      await page.keyboard.type('Rosario')
      await tabTo(page, findButton)
      await page.keyboard.press('Enter')
      await expect(rosarioOption).toBeVisible()
      await tabTo(page, rosarioOption)
      await page.keyboard.press('Space')
      await expect(activeCity).toBeFocused()

      await expect.poll(() => requests.length).toBe(2)
      requests[1].resolve(rosarioReadings)

      for (const [index, action] of updateActions.entries()) {
        const control = page.getByRole('button', { name: action, exact: true })
        await expect(control).toBeEnabled()
        await tabTo(page, control)
        await page.keyboard.press(index % 2 === 0 ? 'Enter' : 'Space')
        await expect.poll(() => requests.length).toBe(index + 3)
        await expect(control).toBeDisabled()
        await expect(control).toBeFocused()
        await expect(control).toHaveCSS('outline-style', 'solid')
        requests[index + 2].resolve(rosarioReadings)
        await expect(control).toBeEnabled()
        await expect(control).toBeFocused()
      }
    } finally {
      for (const request of requests) request.resolve(rosarioReadings)
    }
  })
}
