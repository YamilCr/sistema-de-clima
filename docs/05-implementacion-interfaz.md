# Implementación de la interfaz de MyWeather

La etapa C3 construyó la pantalla principal con un catálogo local de ejemplo. Este documento conserva el diseño y los escenarios de esa etapa. Los contratos vigentes de búsqueda, clima y reintento se detallan en la etapa C5. [Diseño de interfaz](03-diseno-interfaz.md) · [Consultas manuales](07-consultas-manuales.md).

## Responsabilidades y contratos

| Módulo | Responsabilidad y contrato |
|---|---|
| [`App.vue`](../frontend/src/App.vue) | Compone el buscador, la ciudad activa, las tarjetas, la actualización general y los mensajes. Pasa el estado a los componentes y conecta sus eventos con el coordinador. |
| [`CitySearch.vue`](../frontend/src/components/CitySearch.vue) | Recibe `query`, `results`, `status` y `message`. Emite `update:query` al editar, `search` al enviar, `select` con la ciudad elegida y `retry` al reintentar. |
| [`WeatherCard.vue`](../frontend/src/components/WeatherCard.vue) | Una tarjeta sirve para las tres variables. Recibe `metric`, `lectura`, `loading` y `stale`. Muestra el valor, la unidad y la fecha cuando existen. Emite `refresh` con el identificador de la variable. |
| [`UpdateControls.vue`](../frontend/src/components/UpdateControls.vue) | Recibe `loading` y emite `refresh` para la actualización general. |
| [`StatusMessage.vue`](../frontend/src/components/StatusMessage.vue) | Recibe `message`, `variant` y `retryable`. Anuncia avisos o errores y emite `retry` cuando la vista ofrece esa acción. |
| [`useCitySearch.js`](../frontend/src/composables/useCitySearch.js) y [`useWeather.js`](../frontend/src/composables/useWeather.js) | En C5 toman el lugar del coordinador y del catálogo de ejemplo. Gestionan la búsqueda y el clima con los servicios de Open-Meteo. |
| [`weatherMetrics.js`](../frontend/src/config/weatherMetrics.js), [`weatherFormat.js`](../frontend/src/utils/weatherFormat.js) y [`main.css`](../frontend/src/assets/main.css) | Centralizan las variables y sus unidades, el formato de lecturas, fechas y lugares, y los estilos compartidos. |

La separación permite modificar un texto, un estilo o un escenario de prueba en el módulo que lo define. Las tarjetas se generan desde `weatherMetrics.js` y comparten el mismo marcado accesible. Los controles usan botones y un formulario nativos para mantener la navegación por teclado.

## Tema e ilustración

La paleta turquesa y coral toma como referencia Academix. En MyWeather, los colores de texto y controles se ajustan sobre las superficies de cada tema. El degradado de la ilustración recorre la paleta en ciclos de 8 segundos y las tarjetas se elevan al pasar el puntero. Las transiciones y el movimiento decorativo se omiten si el sistema pide movimiento reducido. [Demo de Academix](https://preview.colorlib.com/theme/academix/).

[`main.css`](../frontend/src/assets/main.css) centraliza la paleta y aplica el tema mediante `color-scheme`. El selector sigue al sistema hasta que la persona elige un tema. [`ThemeToggle.vue`](../frontend/src/components/ThemeToggle.vue) guarda la elección en `myweather:theme` y [`index.html`](../frontend/index.html) la aplica antes del primer render. Si el navegador bloquea el almacenamiento, la elección funciona durante la visita actual.

[`WeatherIllustration.vue`](../frontend/src/components/WeatherIllustration.vue) dibuja las nubes con CSS. Es una ilustración decorativa y sus tonos siguen el tema de la página.

## Flujo de estado y fechas

La búsqueda y el clima mantienen estados independientes. Cada control individual modifica solo su variable, y «Actualizar todo» incorpora las tres. El comportamiento completo y su manejo de errores están en la [guía de consultas manuales](07-consultas-manuales.md#solicitudes-y-recuperación).

Cada lectura registra `ciudadId`, `variable`, `valor`, `unidad`, `obtenidaEn` y `fechaDato`. `obtenidaEn` indica cuándo recibió la aplicación el dato. `fechaDato` corresponde al instante meteorológico informado por la fuente. Ambos se expresan en ISO 8601 con zona UTC. La tarjeta muestra la fecha de obtención con formato `es-AR` en la zona horaria del navegador y conserva el valor original en `<time datetime>`. La hora del dato puede ser anterior a la consulta. Las lecturas ausentes se representan con `null`. Cero es un valor válido. [Modelo de diseño](03-modelo-diseno.md#3-modelo-de-datos).

La cabecera de C3 usaba un [paisaje costero decorativo](../frontend/src/assets/patagonia-coast.webp) generado con la herramienta integrada ImageGen. La indicación fue crear una panorámica fotográfica de la costa atlántica patagónica a la hora azul, con acantilados, luz cálida a la derecha y fondo oscuro a la izquierda para mantener legible el texto. La misma imagen acompañaba todas las ciudades del catálogo.

<details>
<summary>Indicación usada para generar el paisaje</summary>

> Use case: photorealistic-natural. Asset type: decorative wide landscape image for a weather dashboard hero. A quiet Patagonian Atlantic coastline at blue hour, inspired by southern Argentina: still deep-blue ocean, a distant low windswept escarpment and small rugged cliffs, luminous amber sunlight breaking through a thin gap in clouds near the right third. Layers of rich dark navy, indigo and muted teal in the cloud deck and waves. Cinematic clean editorial landscape photography with realistic atmospheric scale, understated and finely detailed. Landscape wide 3:2 composition optimized for an extra-wide horizontal crop through the center; the far left quarter is dark low-contrast sky and water as negative space for overlay, the sweeping coastline and warm light occupy center-right, horizon at 58 percent from the top. No city buildings, landmarks, people, letters, numbers, logos, watermark, user interface, icons or graphics. Edge-to-edge photograph.

</details>

## Escenarios de la demo de C3

Estos escenarios usaban el catálogo simulado de C3. En la etapa actual, las pruebas de navegador interceptan las solicitudes para reproducir los resultados y fallos. [Suite de Playwright](../frontend/tests/e2e/weather-live.spec.js).

| Acción | Resultado esperado |
|---|---|
| Abrir MyWeather | Muestra Comodoro Rivadavia y tres lecturas de ejemplo con unidades. |
| Buscar sin texto o escribir un lugar que no está en el catálogo | Informa el motivo y conserva la ciudad activa. |
| Buscar `Córdoba` | Ofrece Córdoba, Argentina, y Córdoba, España, con su región y país. |
| Buscar `error de conexión` | Simula un error de búsqueda y habilita el reintento. |
| Actualizar temperatura | Cambia solo esa lectura y su fecha. |
| Elegir Puerto Madryn y pulsar «Actualizar todo» | La primera acción manual falla. Las lecturas se mantienen, se identifican como anteriores y el reintento obtiene el resultado. |
| Elegir Ushuaia | La temperatura y la humedad aparecen con sus fechas. El viento figura como «No disponible». |

En la verificación de C3 del 28 de noviembre de 2026 pasaron **2 pruebas de Vitest y 6 de Playwright**. Playwright ejecutó los escenarios en Microsoft Edge sobre la compilación de producción. También se revisó visualmente la pantalla a 1440 y 360 píxeles.
