import { effectScope } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useCitySearch } from '../src/composables/useCitySearch.js'

describe('coordinación de la búsqueda de ciudades', () => {
  it('cancela el término anterior y descarta la respuesta aunque el servicio ignore la señal', async () => {
    const previous = Promise.withResolvers()
    const latest = Promise.withResolvers()
    const findCities = vi.fn().mockReturnValueOnce(previous.promise).mockReturnValueOnce(latest.promise)
    const scope = effectScope()
    try {
      const search = scope.run(() => useCitySearch(findCities))
      search.updateQuery('Rosario')
      const olderRequest = search.searchCities()
      search.updateQuery('Córdoba')
      const currentRequest = search.searchCities()
      expect(findCities.mock.calls[0][1].signal.aborted).toBe(true)

      const matches = [{ id: 'geonames:2', nombre: 'Córdoba' }]
      latest.resolve(matches)
      await currentRequest
      previous.resolve([{ id: 'geonames:1', nombre: 'Rosario' }])
      await olderRequest

      expect(search.searchStatus.value).toBe('results')
      expect(search.searchResults.value).toEqual(matches)
    } finally {
      scope.stop()
    }
  })

  it('reutiliza una búsqueda pendiente del mismo término y la cancela al desmontar', async () => {
    const pending = Promise.withResolvers()
    const findCities = vi.fn().mockReturnValue(pending.promise)
    const scope = effectScope()
    const search = scope.run(() => useCitySearch(findCities))

    search.updateQuery('  Rosario ')
    const first = search.searchCities()
    expect(search.searchCities()).toBe(first)
    expect(findCities).toHaveBeenCalledOnce()
    expect(findCities.mock.calls[0][0]).toBe('Rosario')

    scope.stop()
    expect(findCities.mock.calls[0][1].signal.aborted).toBe(true)
    pending.reject(new Error('Solicitud cancelada'))
    await first
    expect(search.searchMessage.value).toBe('')
  })
})
