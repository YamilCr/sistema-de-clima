# Resultados de aceptación del frontend de MyWeather

**Etapa:** C7 · **Fecha:** 28 de noviembre de 2026 · **Versión del frontend:** 0.1.0

La verificación abarcó los 13 escenarios de aceptación de la SRS y los requisitos de calidad asociados. Las pruebas con respuestas controladas reproducen fallos y plazos sin depender de Open-Meteo. Una prueba separada con la API real comprueba el recorrido desde la pantalla. [Escenarios de la SRS](02-especificacion-requisitos-srs.md#6-escenarios-de-aceptación).

## Entorno y evidencias

Se usó Windows con Node.js 22.12.0, npm 11.19.1, Vitest 4.1.12 y Playwright 1.65.1. Las pruebas de navegador se ejecutaron sobre la compilación de producción servida en el equipo local.

| Entorno | Resultado observado |
|---|---|
| Vitest | 32 pruebas aprobadas en 6 archivos. |
| Microsoft Edge 158.0.4370.45 | 18 pruebas aprobadas. Se verificaron 360 y 1920 píxeles, el recorrido por teclado y las acciones táctiles con perfil Pixel 7 emulado. |
| WebKit 27.2, revisión 2388 de Playwright | 18 pruebas aprobadas. Se verificó el flujo táctil con perfil iPhone 13 emulado. |
| Consulta real en Microsoft Edge | 4 respuestas HTTPS 200. La pantalla cargó Comodoro Rivadavia, buscó y seleccionó Rosario y actualizó sus tres lecturas. Se comprobaron las atribuciones visibles. |

Las capturas muestran la carga inicial con datos reales. [Vista de escritorio de 1920 px](evidencias/c7/myweather-escritorio-1920.png) · [Vista de 360 px](evidencias/c7/myweather-vista-360.png).

**RNF-09, compatibilidad.** Se comprobó el flujo en ambos motores con perfiles de escritorio y se probó la interacción táctil emulada. Esta ejecución no incluyó un teléfono físico. El retorno de una pestaña suspendida se probó con cambios de visibilidad y reloj controlados. [Flujo táctil](../frontend/tests/e2e/weather-mobile.spec.js) · [Emulación de dispositivos](https://playwright.dev/docs/emulation).

## Escenarios de aceptación

| Caso y requisitos | Resultado | Evidencia |
|---|---|---|
| CA-01 · RF-01, RF-04 | Aprobado. Comodoro Rivadavia abre con las tres variables y sus unidades. | [Carga y búsqueda](../frontend/tests/e2e/weather-live.spec.js) y flujo real. |
| CA-02 · RF-02, RF-03 | Aprobado. Los homónimos se distinguen por región y país. Si el rótulo se repite, se muestran coordenadas. La consulta usa la ubicación elegida. | [Homónimos](../frontend/tests/e2e/weather-acceptance.spec.js). |
| CA-03 · RF-03 | Aprobado. Sin coincidencias se informa el resultado y se conserva la ciudad activa. | [Carga y búsqueda](../frontend/tests/e2e/weather-live.spec.js). |
| CA-04 · RF-05, RF-08 | Aprobado. Cada botón individual cambia su valor y su fecha. Las otras tarjetas conservan sus valores y fechas, incluso cuando las consultas ocurren en el mismo minuto. | [Actualizaciones por variable](../frontend/tests/e2e/weather-live.spec.js). |
| CA-05 · RF-06, RF-07, RNF-08 | Aprobado. La actualización general y la automática aplican las tres variables. Las acciones simultáneas compatibles comparten una solicitud. | [Actualizaciones manuales](../frontend/tests/e2e/weather-live.spec.js) · [Reloj en navegador](../frontend/tests/e2e/weather-recovery.spec.js). |
| CA-06 · RF-09, RF-10, RNF-03, RNF-04 | Aprobado. La carga aparece, la búsqueda sigue disponible y a los 10 segundos se informa el fallo. El reintento recupera las lecturas. | [Tiempo de espera en navegador](../frontend/tests/e2e/weather-acceptance.spec.js) · [Plazo durante la lectura del cuerpo](../frontend/tests/openMeteoAdapter.test.js). |
| CA-07 · RF-10, RF-11, RNF-02 | Aprobado. Con fallo de API tras recargar aparecen las lecturas de la misma ciudad como «Dato anterior», con sus fechas. | [Recuperación tras recarga](../frontend/tests/e2e/weather-recovery.spec.js). |
| CA-08 · RF-10, RF-12, RNF-02 | Aprobado. Con almacenamiento bloqueado y sin lecturas utilizables, la tarjeta muestra «No disponible» y se puede reintentar. Las entradas corruptas se descartan de forma independiente. | [Bloqueo en navegador](../frontend/tests/e2e/weather-recovery.spec.js) · [Validación de entradas](../frontend/tests/weather-storage.test.js). |
| CA-09 · RF-13, RNF-08 | Aprobado. Cambiar de ciudad cancela la solicitud anterior. Se descartan respuestas tardías incluso en el recorrido A → B → A. | [Cambio en navegador](../frontend/tests/e2e/weather-live.spec.js) · [Respuesta tardía controlada](../frontend/tests/weather.test.js). |
| CA-10 · RNF-05, RNF-06 | Aprobado a 360 y 1920 px. Se comprueban los cuatro controles, el foco visible, el recorrido con teclado y la ausencia de desplazamiento horizontal. | [Recorrido con teclado](../frontend/tests/e2e/weather-keyboard.spec.js) · [Distribución de tarjetas](../frontend/tests/e2e/weather-live.spec.js). |
| CA-11 · RF-07 | Aprobado con reloj y visibilidad controlados. Al volver antes del vencimiento se conserva el plazo. Después de varios intervalos se inicia una sola actualización. | [Ciclo del temporizador](../frontend/tests/weather-refresh.test.js) · [Actualización automática en pantalla](../frontend/tests/e2e/weather-recovery.spec.js). |
| CA-12 · RF-04, RF-10, RF-11 | Aprobado. La lectura ausente se muestra como «No disponible» o se recupera como anterior cuando hay una lectura válida de esa ciudad. Un cero legítimo se conserva. | [Valores ausentes y cero en pantalla](../frontend/tests/e2e/weather-live.spec.js) · [Recuperación de la variable](../frontend/tests/weather.test.js). |
| CA-13 · RF-02 | Aprobado. Una búsqueda vacía o en blanco informa la validación, conserva la ciudad y no genera una solicitud externa. | [Validación del formulario](../frontend/tests/e2e/weather-acceptance.spec.js). |

## Revisión del código y correcciones

- **RNF-01, mantenibilidad.** La vista compone componentes. Los coordinadores gestionan búsqueda, clima y temporizador. El cliente HTTP, el adaptador y el almacenamiento se pueden verificar por separado. [Arquitectura](03-arquitectura.md) · [Prueba aislada del adaptador](../frontend/tests/openMeteoAdapter.test.js).
- **RNF-07 y RF-14, comunicación y atribución.** El JavaScript compilado contiene los dos endpoints HTTPS de Open-Meteo y prescinde de credenciales del proveedor. Las solicitudes del flujo real fueron HTTPS. La interfaz muestra el crédito de Open-Meteo junto al clima y el de GeoNames junto a las coincidencias, con enlaces a CC BY 4.0. [Integración](06-integracion-open-meteo.md).
- **RNF-08, recursos.** Se verificaron la cancelación, la agrupación de consultas y la limpieza del temporizador y del observador al desmontar. [Coordinador del clima](../frontend/tests/weather.test.js) · [Temporizador](../frontend/tests/weather-refresh.test.js).

| Hallazgo | Corrección y verificación |
|---|---|
| Al comenzar una consulta, deshabilitar el botón podía quitar el foco del teclado. | Los botones indican que la acción está deshabilitada sin quitar el foco y bloquean otra activación mientras cargan. Se comprobó con Enter y Espacio a 360 y 1920 px. |
| Dos consultas en el mismo minuto tenían la misma hora visible, aunque sus fechas internas fueran distintas. | Las tarjetas ahora muestran segundos. La prueba verifica el cambio visible y la conservación de los textos de las otras tarjetas. |
| Dos ubicaciones con el mismo nombre, región y país tenían un rótulo idéntico. | Se muestran coordenadas para distinguir los resultados que comparten rótulo. La prueba verifica que se consulten las coordenadas seleccionadas. |

## Reproducción

Desde `frontend/`, ejecutá `npm test` para la suite de lógica. Para el recorrido de Edge usá los comandos del README. Las pruebas de navegador interceptan Open-Meteo. El comando `npm run check:open-meteo` comprueba los servicios con la API pública y requiere conexión. [Instrucciones de ejecución](../README.md#pruebas).

Para repetir la comprobación en WebKit desde PowerShell, instalá el motor y ejecutá la suite. [Motores de navegador de Playwright](https://playwright.dev/docs/browsers).

```powershell
Remove-Item Env:PLAYWRIGHT_CHANNEL -ErrorAction SilentlyContinue
npx playwright install webkit
npm run test:e2e -- --browser=webkit
```
