# Consultas manuales de MyWeather

**Etapa:** C5 · **Fecha:** 28 de noviembre de 2026

La pantalla principal usa datos de Open-Meteo. Al abrirla selecciona Comodoro Rivadavia desde la configuración y consulta sus condiciones actuales. El buscador permite elegir otra ciudad y los cuatro controles actualizan una variable o las tres. Cada tarjeta muestra la hora en que se obtuvo su lectura. Los escenarios simulados de C3 se conservan mediante respuestas controladas en las pruebas de navegador. [Plan de construcción](04-plan-construccion-frontend.md) · [Contrato de las lecturas](06-integracion-open-meteo.md#responsabilidades-y-contratos).

## Responsabilidades

| Módulo | Responsabilidad |
|---|---|
| [`App.vue`](../frontend/src/App.vue) | Conecta el estado y las acciones del coordinador con el buscador, las tarjetas, los controles y los mensajes. |
| [`WeatherCard.vue`](../frontend/src/components/WeatherCard.vue) | Recibe `metric` y `lectura`. Los booleanos `loading` y `stale` permiten señalar de forma independiente si hay una consulta en curso y si la lectura visible es anterior. |
| [`useCitySearch.js`](../frontend/src/composables/useCitySearch.js) | Gestiona el texto, la búsqueda y sus estados. Delega la consulta al servicio de geocodificación. |
| [`useWeather.js`](../frontend/src/composables/useWeather.js) | Coordina la ciudad activa y el estado de sus lecturas. Decide qué variables recibe la pantalla y cuáles se deben reintentar. |
| [`geocodingService.js`](../frontend/src/services/geocodingService.js) y [`openMeteoAdapter.js`](../frontend/src/adapters/openMeteoAdapter.js) | Consultan Open-Meteo y transforman las respuestas al modelo de MyWeather. Comparten el cliente de transporte y su política de errores y tiempo de espera. |

Para modificar la presentación de una tarjeta, el punto de entrada es `WeatherCard.vue`. Si cambia el comportamiento de una actualización, la regla está en `useWeather.js`. Los nombres de campos y las unidades externas se resuelven en el adaptador. [Componentes de la interfaz](05-implementacion-interfaz.md#responsabilidades-y-contratos) · [Integración con Open-Meteo](06-integracion-open-meteo.md).

## Solicitudes y recuperación

La búsqueda y el clima tienen estados y solicitudes independientes. El buscador sigue disponible durante una consulta meteorológica. Al escribir otro término o elegir otra ciudad, el coordinador correspondiente invalida la solicitud anterior y la cancela con `AbortController`. Comprueba la identidad de la solicitud antes de aplicar la respuesta. Esa comprobación protege incluso la secuencia A → B → A. Al desmontar la pantalla se cancelan las solicitudes vigentes.

La consulta meteorológica solicita las tres variables en una misma llamada. Si llega otra acción compatible para la ciudad activa mientras esa consulta está pendiente, se agregan sus variables al resultado esperado. Por ejemplo, pulsar «Actualizar temperatura» y luego «Actualizar viento» puede usar una sola respuesta. Cada acción individual actualiza su variable y su fecha. «Actualizar todo» abarca las tres.

Ante una respuesta parcial, las variables disponibles se aplican y las ausentes se indican en sus tarjetas. Si una variable fallida ya tenía una lectura en la ciudad activa, esa lectura conserva su fecha y queda marcada como «Dato anterior», incluso mientras se reintenta. Si nunca se obtuvo una lectura válida, la tarjeta muestra «No disponible». El reintento de clima solicita el conjunto de variables aún fallidas de la ciudad activa. El reintento de búsqueda vuelve a consultar el término vigente. C5 introdujo la recuperación en memoria y C6 la extendió al almacenamiento local. [Actualización automática y recuperación](08-actualizacion-y-recuperacion.md).

La interfaz acredita a Open-Meteo como fuente meteorológica y a GeoNames como fuente de ubicaciones, con un enlace a la licencia correspondiente. [Atribución de Open-Meteo](https://open-meteo.com/en/licence) · [Atribución de geocodificación](https://open-meteo.com/en/docs/geocoding-api#attribution).

## Verificación y requisitos

Desde `frontend/`, ejecutá `npm test` para los casos de lógica y `npm run test:e2e` para los flujos en navegador con respuestas controladas. El comando `npm run check:open-meteo` consulta la API pública y requiere conexión a internet. [Instrucciones de ejecución](../README.md#pruebas).

El 28 de noviembre de 2026 pasaron **21 pruebas de Vitest y 9 de Playwright**. Playwright usó Microsoft Edge sobre la compilación de producción. En una sesión separada con la API real se verificaron la carga inicial de Comodoro Rivadavia, la búsqueda y selección de Rosario y la actualización solo de temperatura, con las fechas originales de humedad y viento. [Flujos de navegador](../frontend/tests/e2e/weather-live.spec.js) · [Pruebas del clima](../frontend/tests/weather.test.js) · [Pruebas de búsqueda](../frontend/tests/city-search.test.js).

| Comportamiento | Requisitos y casos de aceptación |
|---|---|
| Carga inicial, búsqueda, selección y búsqueda vacía | RF-01 a RF-04 · CA-01 a CA-03, CA-13 |
| Actualización por variable, fechas independientes y actualización general | RF-05, RF-06, RF-08 · CA-04 y parte manual de CA-05 |
| Carga, fallo, recuperación en memoria y respuesta parcial | RF-04, RF-09, RF-10 · RNF-03, RNF-04 · CA-06, CA-12 |
| Conservación de la ciudad activa y descarte de respuestas anteriores | RF-13 · RNF-08 · CA-09 |
| Separación de responsabilidades y atribución | RNF-01, RF-14 |

Los casos de recuperación tras recargar y de actualización periódica se describen en la documentación de C6. [Verificación de C6](08-actualizacion-y-recuperacion.md#verificación) · [Especificación de requisitos](02-especificacion-requisitos-srs.md).
