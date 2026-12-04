import { effectScope } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWeatherRefresh } from '../src/composables/useWeatherRefresh.js'

const fiveMinutes = 300_000

describe('actualización automática del clima', () => {
  let scope
  let page
  let refreshAll
  let timer

  function setVisibility(hidden) {
    page.hidden = hidden
    page.dispatchEvent(new Event('visibilitychange'))
  }

  beforeEach(() => {
    vi.useFakeTimers()
    page = Object.assign(new EventTarget(), { hidden: false })
    vi.stubGlobal('document', page)
    scope = effectScope()
    refreshAll = vi.fn(() => timer.markGeneralUpdate())
    timer = scope.run(() => useWeatherRefresh(refreshAll))
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('espera cinco minutos desde el último inicio general registrado', () => {
    vi.advanceTimersByTime(fiveMinutes)
    expect(refreshAll).not.toHaveBeenCalled()

    timer.markGeneralUpdate()
    vi.advanceTimersByTime(fiveMinutes - 1)
    expect(refreshAll).not.toHaveBeenCalled()

    timer.markGeneralUpdate()
    vi.advanceTimersByTime(fiveMinutes - 1)
    expect(refreshAll).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(refreshAll).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(1)
  })

  it('mantiene el plazo restante al volver antes de que venza', () => {
    timer.markGeneralUpdate()
    vi.advanceTimersByTime(20_000)
    setVisibility(true)
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(100_000)
    setVisibility(false)

    vi.advanceTimersByTime(fiveMinutes - 120_000 - 1)
    expect(refreshAll).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(refreshAll).toHaveBeenCalledOnce()
  })

  it('recupera una sola actualización al volver después de varios intervalos', () => {
    refreshAll.mockImplementation(() => {})
    timer.markGeneralUpdate()
    setVisibility(true)
    vi.advanceTimersByTime(fiveMinutes * 3)
    expect(refreshAll).not.toHaveBeenCalled()

    setVisibility(false)
    setVisibility(false)
    expect(refreshAll).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(fiveMinutes)
    expect(refreshAll).toHaveBeenCalledTimes(2)
  })

  it('libera el temporizador y el listener al desmontar', () => {
    const removeListener = vi.spyOn(page, 'removeEventListener')
    timer.markGeneralUpdate()
    scope.stop()
    expect(removeListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
    expect(vi.getTimerCount()).toBe(0)

    setVisibility(true)
    vi.advanceTimersByTime(fiveMinutes)
    setVisibility(false)
    timer.markGeneralUpdate()
    expect(vi.getTimerCount()).toBe(0)
    expect(refreshAll).not.toHaveBeenCalled()
  })

  it('evita el temporizador cuando no hay documento de navegador', () => {
    vi.stubGlobal('document', undefined)
    const noBrowserTimer = scope.run(() => useWeatherRefresh(refreshAll))

    noBrowserTimer.markGeneralUpdate()

    expect(vi.getTimerCount()).toBe(0)
  })
})
