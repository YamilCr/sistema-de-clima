import { weatherRequestTimeoutMs } from '../config/weatherConfig.js'

/** Error que el coordinador puede interpretar sin depender del texto del proveedor. */
export class OpenMeteoError extends Error {
  constructor(code, message, { cause, status } = {}) {
    super(message, { cause })
    this.name = 'OpenMeteoError'
    this.code = code
    if (status !== undefined) this.status = status
  }
}

async function fetchJson(url, signal) {
  let response
  try {
    response = await fetch(url, { signal })
  } catch (cause) {
    throw new OpenMeteoError('network', 'No se pudo conectar con Open-Meteo.', { cause })
  }

  if (!response.ok) {
    throw new OpenMeteoError('http', 'Open-Meteo rechazó la solicitud.', { status: response.status })
  }

  try {
    return await response.json()
  } catch (cause) {
    if (cause instanceof TypeError) {
      throw new OpenMeteoError('network', 'Se interrumpió la respuesta de Open-Meteo.', { cause })
    }
    throw new OpenMeteoError('invalid-response', 'Open-Meteo devolvió JSON inválido.', { cause })
  }
}

/** Aplica el plazo a la conexión y a la lectura del cuerpo de la respuesta. */
export async function requestOpenMeteoJson(url, { signal } = {}) {
  const aborted = () => new OpenMeteoError('aborted', 'Se canceló la consulta.', { cause: signal?.reason })
  if (signal?.aborted) throw aborted()

  const controller = new AbortController()
  let timeoutId
  let cancelFromCaller

  // La carrera hace que el plazo se cumpla aunque el transporte tarde en interrumpirse.
  const interruption = new Promise((_, reject) => {
    function interrupt(error) {
      reject(error)
      controller.abort(error)
    }

    cancelFromCaller = () => interrupt(aborted())
    signal?.addEventListener('abort', cancelFromCaller, { once: true })
    timeoutId = setTimeout(() => {
      interrupt(new OpenMeteoError('timeout', 'Se agotó el tiempo de espera de Open-Meteo.'))
    }, weatherRequestTimeoutMs)
  })

  try {
    return await Promise.race([fetchJson(url, controller.signal), interruption])
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', cancelFromCaller)
  }
}
