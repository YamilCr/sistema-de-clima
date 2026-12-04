import { onScopeDispose, ref } from 'vue'
import { searchCities as providerSearch } from '../services/geocodingService.js'

/** Coordina las consultas del buscador con independencia de la consulta meteorológica. */
export function useCitySearch(findCities = providerSearch) {
  const query = ref('')
  const searchResults = ref([])
  const searchStatus = ref('idle')
  const searchMessage = ref('')
  let activeRequest = null

  function cancelSearch() {
    const request = activeRequest
    activeRequest = null
    request?.controller.abort()
  }

  function updateQuery(value) {
    if (query.value === value) return
    query.value = value
    cancelSearch()
    searchResults.value = []
    searchStatus.value = 'idle'
    searchMessage.value = ''
  }

  async function runSearch(request) {
    try {
      const results = await findCities(request.term, { signal: request.controller.signal })
      // Algunos transportes pueden entregar una respuesta después de la cancelación.
      if (request !== activeRequest) return

      searchResults.value = results
      searchStatus.value = results.length ? 'results' : 'empty'
      if (!results.length) searchMessage.value = 'No encontramos ciudades con ese nombre.'
    } catch (error) {
      if (request !== activeRequest) return

      searchStatus.value = 'error'
      searchMessage.value = error?.code === 'timeout'
        ? 'La búsqueda tardó demasiado. Volvé a intentarlo.'
        : 'No pudimos buscar ciudades. Volvé a intentarlo.'
    } finally {
      if (request === activeRequest) activeRequest = null
    }
  }

  function searchCities() {
    const term = query.value.trim()
    if (activeRequest?.term === term) return activeRequest.promise

    cancelSearch()
    searchResults.value = []
    searchMessage.value = ''
    if (!term) {
      searchStatus.value = 'invalid'
      searchMessage.value = 'Ingresá una ciudad para buscar.'
      return
    }

    const request = { term, controller: new AbortController() }
    activeRequest = request
    searchStatus.value = 'loading'
    request.promise = runSearch(request)
    return request.promise
  }

  onScopeDispose(cancelSearch)

  return { query, searchResults, searchStatus, searchMessage, updateQuery, searchCities }
}
