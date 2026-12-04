const readingDate = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})
const readingNumber = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })

export function formatReadingDate(isoDate) {
  return readingDate.format(new Date(isoDate))
}

export function formatReadingValue(value) {
  return readingNumber.format(value)
}

/** Los datos regionales ayudan a distinguir ciudades con el mismo nombre. */
export function formatCityRegion(city) {
  return [city.region, city.pais].filter(Boolean).join(', ')
}
