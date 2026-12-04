# Actualización automática y recuperación de lecturas

**Etapa:** C6 · **Fecha:** 28 de noviembre de 2026

MyWeather consulta las tres variables cada cinco minutos mientras la pestaña está visible. El navegador guarda el último valor válido de cada ciudad y variable para recuperarlo si una consulta posterior falla, incluso después de recargar la página. La interfaz distingue las lecturas recuperadas con el aviso «Dato anterior» y conserva su fecha de obtención. [Plan de construcción](04-plan-construccion-frontend.md) · [Especificación de requisitos](02-especificacion-requisitos-srs.md).

## Responsabilidades

| Módulo | Responsabilidad |
|---|---|
| [`weatherConfig.js`](../frontend/src/config/weatherConfig.js) | Define el intervalo en minutos y milisegundos. La pantalla toma de la misma configuración el intervalo que informa al usuario. |
| [`useWeather.js`](../frontend/src/composables/useWeather.js) | Decide cuándo comienza una acción general, agrupa solicitudes en curso, guarda las lecturas válidas y recupera las afectadas por fallos. |
| [`useWeatherRefresh.js`](../frontend/src/composables/useWeatherRefresh.js) | Calcula el vencimiento, programa un temporizador y revisa el plazo cuando vuelve a hacerse visible la pestaña. |
| [`weatherStorage.js`](../frontend/src/storage/weatherStorage.js) | Lee, valida y guarda las lecturas en `localStorage`, con claves independientes para cada ciudad y variable. |
| [`App.vue`](../frontend/src/App.vue) | Presenta el intervalo, el resultado de las consultas y el aviso de almacenamiento si el usuario pierde acceso a datos anteriores. |

El adaptador meteorológico sigue ocupándose del contrato de lecturas. La recuperación y el intervalo se coordinan por fuera de los componentes visuales. [Contrato de Open-Meteo](06-integracion-open-meteo.md#responsabilidades-y-contratos).

## Ciclo de actualización

El plazo empieza al iniciar la consulta general de apertura, selección de ciudad, actualización manual o actualización automática. Si una acción general se incorpora a una consulta individual que sigue pendiente, el nuevo plazo empieza en ese momento y ambas comparten la respuesta. Una segunda acción general pendiente comparte el mismo plazo. Cada actualización individual conserva el vencimiento ya programado.

Al ocultar la pestaña se cancela el temporizador y se conserva la fecha de vencimiento. Al volver, si el plazo venció, se intenta una actualización general. Si aún queda tiempo, se programa el tiempo restante. Si transcurrieron varios intervalos, se hace un solo intento. Al desmontar la vista se retiran el temporizador y el observador de visibilidad, y el coordinador cancela la consulta meteorológica que siga activa.

Los cinco minutos son el intervalo de consulta de MyWeather. La hora del dato meteorológico depende del proveedor y puede repetirse entre llamadas.

## Persistencia y fallos

Se usan claves con el formato `myweather:v1:<ciudadId>:<variable>`. Cada valor conserva su unidad, fecha de obtención y fecha del dato meteorológico cuando existe. El almacenamiento valida ciudad, variable, unidades, valor finito y fechas UTC. Una entrada dañada se ignora de forma independiente. Un valor cero válido se conserva. Las escrituras de una variable respetan las demás claves y la lectura más reciente de esa misma clave.

Un fallo total o parcial activa la recuperación solo para las variables afectadas de la ciudad activa. Si coinciden una lectura en memoria y otra guardada, se muestra la más reciente. Si falta una lectura utilizable, la tarjeta indica «No disponible». Si el almacenamiento está bloqueado y esa variable tampoco tiene una lectura en memoria, la interfaz indica que no pudo recuperar los datos guardados. La búsqueda, las consultas manuales y los reintentos siguen disponibles.

## Verificación

| Caso | Cobertura |
|---|---|
| CA-05 y CA-11 | Plazo con reloj controlado, conservación del plazo mientras se actualiza una variable, reanudación de pestaña y limpieza al desmontar. |
| CA-07 y CA-12 | Recuperación de lecturas con sus fechas, valores independientes y datos parciales. |
| CA-08 | Datos ausentes, entradas corruptas y almacenamiento bloqueado o con errores de acceso. |
| CA-09 | Aislamiento de lecturas guardadas entre ciudades y descarte de respuestas obsoletas. |

Desde `frontend/`, `npm test` ejecuta los casos de lógica. `npm run test:e2e` verifica la pantalla con respuestas controladas del proveedor. [Pruebas del temporizador](../frontend/tests/weather-refresh.test.js) · [Pruebas del almacenamiento](../frontend/tests/weather-storage.test.js) · [Pruebas del coordinador](../frontend/tests/weather.test.js) · [Pruebas de navegador](../frontend/tests/e2e/weather-recovery.spec.js).

El 28 de noviembre de 2026 pasaron **32 pruebas de Vitest y 12 de Playwright**. Playwright ejecutó la compilación de producción en Microsoft Edge. Se comprobó la actualización de las tres variables al vencer el plazo y la recuperación tras recargar con el proveedor en error, conservando los valores y las fechas por variable. También se verificó que la aplicación siga operativa con el almacenamiento bloqueado.
