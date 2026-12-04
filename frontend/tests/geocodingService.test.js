import { afterEach, describe, expect, it, vi } from 'vitest'
import { searchCities } from '../src/services/geocodingService.js'

const cordobaArgentina = {
  id: 3860259,
  name: 'Córdoba',
  admin1: 'Provincia de Córdoba',
  country: 'Argentina',
  latitude: -31.4135,
  longitude: -64.18105,
  timezone: 'America/Argentina/Cordoba',
}

const cordobaSpain = {
  id: 2519240,
  name: 'Córdoba',
  admin1: 'Andalucía',
  country: 'España',
  latitude: 37.89155,
  longitude: -4.77275,
}

function mockResponse(body) {
  const fetchMock = vi.fn().mockResolvedValue(Response.json(body))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('searchCities', () => {
  it('busca el texto en español y distingue ubicaciones con el mismo nombre', async () => {
    const fetchMock = mockResponse({ results: [cordobaArgentina, cordobaSpain] })

    const cities = await searchCities('  Córdoba  ')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const url = new URL(fetchMock.mock.calls[0][0])
    expect(url.origin + url.pathname).toBe('https://geocoding-api.open-meteo.com/v1/search')
    expect(url.searchParams.get('name')).toBe('Córdoba')
    expect(url.searchParams.get('language')).toBe('es')
    expect(url.searchParams.has('apikey')).toBe(false)
    expect(cities).toEqual([
      {
        id: 'geonames:3860259',
        nombre: 'Córdoba',
        region: 'Provincia de Córdoba',
        pais: 'Argentina',
        latitud: -31.4135,
        longitud: -64.18105,
        zonaHoraria: 'America/Argentina/Cordoba',
      },
      {
        id: 'geonames:2519240',
        nombre: 'Córdoba',
        region: 'Andalucía',
        pais: 'España',
        latitud: 37.89155,
        longitud: -4.77275,
        zonaHoraria: null,
      },
    ])
  })

  it('conserva la primera coincidencia por ID y descarta entradas inválidas', async () => {
    mockResponse({
      results: [
        null,
        { ...cordobaArgentina, id: '3860259' },
        { ...cordobaSpain, longitude: 181 },
        { ...cordobaSpain, latitude: '37.89' },
        { ...cordobaSpain, name: '  ' },
        { ...cordobaArgentina, latitude: 0, admin1: '', country: null },
        cordobaArgentina,
      ],
    })

    await expect(searchCities('Córdoba')).resolves.toEqual([
      expect.objectContaining({ id: 'geonames:3860259', latitud: 0, region: null, pais: null }),
    ])
  })

  it('resuelve una búsqueda vacía sin consultar la API', async () => {
    const fetchMock = mockResponse({ results: [cordobaArgentina] })

    await expect(searchCities('   ')).resolves.toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([{ generationtime_ms: 0.2 }, { results: [] }])(
    'resuelve sin coincidencias ante una respuesta válida (%j)',
    async (body) => {
      mockResponse(body)
      await expect(searchCities('Córdoba')).resolves.toEqual([])
    },
  )

  it.each([[[]], [null], [{ error: true }], [{ results: null }], [{ results: [{ id: 1 }] }]])(
    'distingue una respuesta inválida de una búsqueda sin coincidencias (%j)',
    async (body) => {
      mockResponse(body)
      await expect(searchCities('Córdoba')).rejects.toMatchObject({ code: 'invalid-response' })
    },
  )
})
