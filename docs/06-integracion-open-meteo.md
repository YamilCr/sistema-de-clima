# Integración de MyWeather con Open-Meteo

**Etapa:** C4 · **Fecha:** 28 de noviembre de 2026

MyWeather consulta dos servicios públicos por HTTPS. La búsqueda devuelve ciudades del modelo de la aplicación. El adaptador transforma los datos de clima actual en lecturas de temperatura, humedad y viento. Los coordinadores de C5 conectan ambos servicios con la pantalla. [Consultas manuales](07-consultas-manuales.md).

## Responsabilidades y contratos

| Módulo | Responsabilidad |
|---|---|
| [`geocodingService.js`](../frontend/src/services/geocodingService.js) | `searchCities(texto, { signal })` busca por nombre con `language=es`. Devuelve ciudades con identidad `geonames:<id>`, nombre, coordenadas y, si están disponibles, región, país y zona horaria. Deduplica coincidencias por identidad. Si no hay coincidencias, devuelve `[]`. |
| [`openMeteoAdapter.js`](../frontend/src/adapters/openMeteoAdapter.js) | `getCurrentWeather(ciudad, { signal })` solicita las tres variables como condiciones actuales en una sola llamada. Devuelve `{ ciudadId, lecturas }` y pone `null` en las variables ausentes o con valores o unidades inválidos. Conserva el cero. |
| [`openMeteoClient.js`](../frontend/src/services/openMeteoClient.js) | Aplica la misma política de transporte, errores y cancelación a ambos servicios. El plazo cubre conexión y lectura del cuerpo. Libera el temporizador y retira el escuchador de cancelación cuando termina la operación. |
| [`weatherConfig.js`](../frontend/src/config/weatherConfig.js) | Centraliza la ciudad inicial y el plazo de 10 segundos por solicitud. |

Los parámetros y nombres externos quedan en el módulo que consulta cada servicio. El coordinador y los componentes consumen los nombres y unidades propios. Al cambiar el proveedor, el nuevo adaptador debe respetar ese contrato y convertir sus unidades. [Modelo de diseño](03-modelo-diseno.md#3-modelo-de-datos) · [API meteorológica](https://open-meteo.com/en/docs) · [API de geocodificación](https://open-meteo.com/en/docs/geocoding-api).

| Campo de Open-Meteo | Clave de lectura | Unidad esperada |
|---|---|---|
| `temperature_2m` | `temperatura` | °C |
| `relative_humidity_2m` | `humedad` | % |
| `wind_speed_10m` | `viento` | km/h |

Cada lectura válida conserva `ciudadId`, `variable`, `valor`, `unidad`, `obtenidaEn` y `fechaDato`. `obtenidaEn` es el instante en que la aplicación recibió la respuesta. `fechaDato` es el instante de validez informado por Open-Meteo, convertido de segundos Unix a ISO 8601 en UTC. Si ese campo está ausente o es inválido, `fechaDato` es `null`. [Formato de tiempo de Open-Meteo](https://open-meteo.com/en/docs).

## Fallos y responsabilidades de la pantalla

| Código | Significado |
|---|---|
| `invalid-input` | Falta una entrada válida del llamador. |
| `network` | Falló la conexión o se interrumpió la lectura de la respuesta. |
| `http` | El proveedor devolvió un estado HTTP de error, disponible en `error.status`. |
| `invalid-response` | El cuerpo no contiene JSON válido o el servicio recibió una estructura inválida. |
| `timeout` | El proveedor no completó la respuesta dentro del plazo configurado. |
| `aborted` | El llamador canceló la solicitud, por ejemplo, al cambiar de ciudad. |

Los coordinadores descartan las solicitudes canceladas deliberadamente y ofrecen un mensaje y reintento para los fallos que afectan a la vista. Una lectura `null` en una respuesta parcial identifica la variable afectada. La gestión de los reintentos y de las lecturas que se conservan queda a cargo de los coordinadores. [Manejo de solicitudes y recuperación](07-consultas-manuales.md#solicitudes-y-recuperación).

## Uso del proveedor

El acceso gratuito cubre la búsqueda y las condiciones actuales sin clave para uso no comercial. Los límites publicados son 600 llamadas por minuto, 5.000 por hora y 10.000 por día. Una actualización de MyWeather agrupa las tres variables para una ciudad. La pantalla acredita a Open-Meteo junto a las lecturas y a GeoNames junto a los resultados de ubicación, con enlaces a la licencia CC BY 4.0. La licencia pide indicar los cambios en los datos cuando corresponda. [Condiciones de uso](https://open-meteo.com/en/terms) · [Licencia y atribución](https://open-meteo.com/en/licence) · [Fuentes de geocodificación](https://open-meteo.com/en/docs/geocoding-api#attribution).

## Verificación

Desde `frontend/`, `npm test` ejecuta los casos controlados de ciudad, unidades, respuestas parciales, cero, errores HTTP, red, plazo y cancelación. No consume el servicio externo. `npm run check:open-meteo` ejecuta una búsqueda real y consulta el clima de la coincidencia que comparte el identificador con la ciudad inicial. El comando requiere acceso a internet y hace dos solicitudes en una ejecución exitosa. [Pruebas de geocodificación](../frontend/tests/geocodingService.test.js) · [Pruebas del adaptador](../frontend/tests/openMeteoAdapter.test.js) · [Comprobación en vivo](../frontend/scripts/check-open-meteo.js).

El 28 de noviembre de 2026, la comprobación en vivo devolvió Comodoro Rivadavia, Provincia del Chubut, Argentina, con `geonames:3860443`. Las lecturas obtenidas fueron **18,7 °C, 35 % y 16,9 km/h**, con fecha del dato **05:00 UTC**. Estos valores registran esa ejecución. También se ejecutaron los dos módulos desde Microsoft Edge con el servidor local de Vite y ambos pudieron leer las respuestas de Open-Meteo. Pasaron las 18 pruebas de Vitest, incluidas 16 de la integración, y la compilación de producción.
