import { expect, test } from '@playwright/test'
import { mockOpenMeteo } from './openMeteoFixtures.js'

test('la compilación de producción abre MyWeather', async ({ page }) => {
  await mockOpenMeteo(page)
  const response = await page.goto('/')

  expect(response?.ok()).toBe(true)
  await expect(page.getByRole('heading', { name: 'MyWeather', level: 1 })).toBeVisible()
})

test('usa el tema del sistema hasta que el usuario elige uno y respeta el movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await mockOpenMeteo(page)
  await page.goto('/')

  const root = page.locator('html')
  const activateLight = page.getByRole('button', { name: 'Activar tema claro' })
  await expect(root).toHaveCSS('color-scheme', 'light dark')
  await expect(activateLight).toBeVisible()

  await page.emulateMedia({ colorScheme: 'light' })
  const activateDark = page.getByRole('button', { name: 'Activar tema oscuro' })
  await expect(activateDark).toBeVisible()
  await activateDark.click()
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await expect(activateLight).toBeFocused()

  await page.reload()
  await expect(root).toHaveCSS('color-scheme', 'dark')
  const heroAnimation = () => page.locator('.location-hero').evaluate(
    (hero) => getComputedStyle(hero, '::before').animationDuration,
  )
  expect(await heroAnimation()).toBe('0s')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  expect(await heroAnimation()).toBe('8s')
})
