# Plan de construcción del frontend de MyWeather

**Proyecto:** reingeniería de MyWeather  
**Fecha:** 3 de diciembre de 2026  
**Versión:** 0.10  
**Estado:** rediseño compilado y verificado localmente. Paquete final y publicación pendientes.

## 1 Objetivo y decisiones de implementación

Construir la aplicación web del clima mediante entregas verificables, desde el diseño técnico hasta una versión preparada para publicar. El desarrollo seguirá el [alcance](02-alcance.md) y la [especificación de requisitos](02-especificacion-requisitos-srs.md).

El stack acordado es **Vue 3, JavaScript, Vite y Tailwind CSS**. La aplicación será una SPA ejecutada en el navegador, con arquitectura por capas y componentes, integración con Open-Meteo mediante el patrón Adapter y persistencia de los últimos resultados en localStorage.

Este plan cubre la construcción del frontend y sus pruebas. El análisis de la aplicación Java y los documentos de requisitos son entradas del trabajo; la preparación completa de la defensa pertenece al plan general del proyecto.

## 2 Organización del trabajo y estimación

La estimación inicial es de **25 a 38 horas de trabajo para una persona**. Las etapas se completarán en el orden indicado y las pruebas de cada entrega acompañarán su implementación. La revisión final reunirá esas evidencias y comprobará el flujo completo.

| Etapa | Entregable | Estimación | Dependencia | Avance |
|---|---|---|---|---:|
| C1 Diseño técnico | Arquitectura, estructura de directorios y contratos de datos definidos. | 2–3 h | Alcance y SRS. | 100 % |
| C2 Base del proyecto | Aplicación Vue ejecutable y compilación de producción funcional. | 2–3 h | C1. | 100 % |
| C3 Interfaz con datos de ejemplo | Vista principal adaptable con todos los controles y estados. | 4–6 h | C2. | 100 % |
| C4 Integración con Open-Meteo | Búsqueda de ciudades y adaptador meteorológico verificables. | 3–5 h | C1 y C2. | 100 % |
| C5 Consultas y actualización manual | Flujo completo conectado a la interfaz, con cuatro controles de actualización. | 4–6 h | C3 y C4. | 100 % |
| C6 Actualización automática y recuperación | Temporizador, almacenamiento local y recuperación ante fallos. | 4–6 h | C5. | 100 % |
| C7 Verificación y correcciones | Casos de aceptación ejecutados y resultados registrados. | 4–6 h | C6. | 100 % |
| C8 Preparación de la entrega | Versión de producción e instrucciones de ejecución y publicación. | 2–3 h | C7. | En curso |
| **Total inicial estimado** | | **25–38 h** | | |

El avance se registra por etapa. El 100 % indica que se verificó su criterio de cierre. El 0 % indica que queda pendiente de ejecución.

El proyecto inició el 20 de noviembre de 2026 y la entrega está fijada para el 5 de diciembre de 2026. El plan general registra la calendarización de los pendientes. Las horas reales se consignarán cuando estén disponibles. [Cronograma del proyecto](01-plan-general-proyecto.md#71-calendarización).

## 3 Actividades y criterios de cierre

### C1 Diseño técnico

- Documentar la arquitectura en `docs/03-arquitectura.md`, con responsabilidades y flujo de consulta.
- Consolidar la estructura acordada: `frontend/src/components`, `composables`, `adapters`, `services`, `storage`, `config` y `assets`; las pruebas se ubicarán en `frontend/tests`.
- Definir una identidad estable para cada ciudad y el contrato de cada variable meteorológica: valor, unidad, fecha de obtención y fecha del dato del proveedor cuando exista.
- Definir la operación `getCurrentWeather(ciudad, { signal })` del adaptador y el resultado de la búsqueda de ciudades. El adaptador extraerá las coordenadas de la ciudad y la interfaz consumirá el modelo propio de la aplicación.
- Precisar los estados de carga, error, dato ausente y dato anterior, y su representación en la vista.

**Cierre:** el diseño permite actualizar una variable sin alterar las otras ni sus fechas, y distingue la hora de consulta de la fecha del dato meteorológico.

### C2 Base del proyecto

- Comprobar las herramientas disponibles y las versiones compatibles antes de crear el proyecto.
- Crear `frontend` con Vue 3, JavaScript y Vite; configurar Tailwind CSS según la versión elegida.
- Crear la estructura de archivos, entrada de estilos, configuración y scripts de desarrollo y compilación.
- Registrar las dependencias en el archivo de bloqueo y preparar `.gitignore` e instrucciones iniciales de ejecución.
- Preparar las herramientas para ejecutar las pruebas de lógica, componentes y flujos principales previstas en el plan.

**Cierre:** la aplicación abre en desarrollo, aplica los estilos y genera una compilación de producción sin errores.

### C3 Interfaz con datos de ejemplo

- Construir `CitySearch.vue`, `WeatherCard.vue`, `UpdateControls.vue` y `StatusMessage.vue`, compuestos desde `App.vue`.
- Reutilizar la tarjeta para temperatura, humedad y viento, con unidades y fechas visibles.
- Incluir los tres controles individuales y el cuarto control «Actualizar todo».
- Preparar las vistas de carga, búsqueda sin coincidencias, error, dato no disponible y resultado anterior.
- Ajustar la vista a computadora y teléfono siguiendo los bocetos; incorporar etiquetas, foco visible y navegación con teclado.

**Cierre:** los estados se pueden revisar con datos de ejemplo y la vista es utilizable a 360 y 1920 píxeles, sin desplazamiento horizontal.

### C4 Integración con Open-Meteo

- Revisar la documentación vigente del proveedor, sus unidades, límites y condiciones de atribución.
- Implementar `geocodingService.js` para buscar ciudades con información que permita distinguir coincidencias.
- Implementar `openMeteoAdapter.js`: consultar el clima y convertir la respuesta al contrato propio.
- Incorporar validación de respuestas, cancelación de solicitudes y un tiempo de espera configurable, inicialmente de 10 segundos según la SRS.
- Probar la conversión con respuestas válidas, incompletas e inválidas. Un dato ausente se mantendrá como no disponible; un valor cero válido se conservará.

**Cierre:** la búsqueda entrega ciudades seleccionables y el adaptador devuelve valores y unidades coherentes. Las pruebas controladas verifican errores sin depender de la disponibilidad de la API; una consulta real comprueba la integración.

### C5 Consultas y actualización manual

- Implementar `useWeather.js` para coordinar ciudad, datos, solicitudes y estados de la pantalla.
- Consultar Comodoro Rivadavia al abrir y permitir buscar y seleccionar otra ciudad.
- Conectar las acciones individuales y generales. Cada actualización individual aplicará solamente el valor solicitado y su fecha, aunque el proveedor devuelva más variables.
- Mostrar carga y errores con opción de reintento, manteniendo disponible el buscador durante una consulta.
- Coordinar o cancelar solicitudes superpuestas y comprobar su identidad antes de aplicar resultados. Una respuesta de una ciudad anterior no podrá sustituir los datos de la ciudad activa.

**Cierre:** funcionan las cuatro acciones manuales, los estados corresponden a la solicitud activa y un cambio rápido de ciudad conserva datos coherentes.

### C6 Actualización automática y recuperación

- Configurar en `weatherConfig.js` el intervalo de cinco minutos, la ciudad inicial y el tiempo de espera.
- Programar la actualización general desde el inicio de la última acción general, automática o manual. Si se incorpora a una consulta individual en curso, el intervalo comienza en ese momento. Una repetición de la acción general pendiente comparte el resultado sin reiniciar el intervalo; una acción individual tampoco lo reinicia.
- Comprobar la antigüedad al regresar a la pestaña y liberar temporizadores al desmontar la vista.
- Implementar `weatherStorage.js` para guardar resultados exitosos por ciudad y variable con sus fechas. Una actualización individual conservará las otras entradas guardadas.
- Ante un fallo, recuperar solamente datos de la misma ciudad e identificarlos como potencialmente desactualizados. Los fallos o datos inválidos no sobrescribirán el último valor válido.
- Manejar almacenamiento bloqueado, contenido corrupto o errores de escritura, conservando la consulta y el estado en memoria.

**Cierre:** un reloj controlado verifica la actualización y la limpieza del temporizador; las pruebas de recuperación cubren caché disponible, ausente, corrupta y almacenamiento inaccesible.

### C7 Verificación y correcciones

- Ejecutar los escenarios de la sección 4 y corregir los incumplimientos del alcance.
- Usar respuestas de prueba y solicitudes controladas para comprobar fechas, errores y cambios rápidos de ciudad.
- Revisar la interfaz en los tamaños definidos, con teclado y en los navegadores seleccionados; registrar sus versiones y el entorno de prueba móvil.
- Registrar resultados y evidencias en `docs/07-resultados-pruebas-frontend.md`, vinculados con los requisitos correspondientes.

**Cierre:** los requisitos del alcance tienen resultados registrados y los defectos que impiden cumplirlos están corregidos. Las pruebas controladas se complementan con una consulta real del flujo principal.

### C8 Preparación de la entrega

- Generar la compilación final y comprobarla mediante una vista previa de producción.
- Actualizar el README con requisitos del entorno, instalación, ejecución, pruebas y compilación.
- Documentar el procedimiento de publicación y verificar la aplicación publicada cuando se defina el alojamiento.
- Comprobar la atribución del proveedor y actualizar arquitectura, trazabilidad y estado del plan.

**Cierre:** otra persona puede ejecutar y compilar el proyecto con las instrucciones. La entrega incluye código, documentación y evidencias; la publicación se comprueba con la URL del entorno acordado.

## 4 Verificación de los requisitos

Los identificadores CA, RF y RNF corresponden a la SRS. Las pruebas se implementarán junto con el comportamiento al que protegen.

| Caso | Comportamiento a verificar | Requisitos |
|---|---|---|
| CA-01 | Carga inicial de Comodoro Rivadavia y tres variables con unidades. | RF-01, RF-04 |
| CA-02 | Búsqueda con coincidencias y selección de ubicación. | RF-02, RF-03 |
| CA-03 | Búsqueda sin coincidencias que conserva la ciudad activa. | RF-03 |
| CA-04 | Actualización individual que conserva los otros valores y fechas; repetir para las tres variables. | RF-05, RF-08 |
| CA-05 | Actualización general manual y automática sin solicitudes duplicadas. | RF-06, RF-07, RNF-08 |
| CA-06 | Red lenta, carga visible, buscador utilizable y tiempo de espera con reintento. | RF-09, RF-10, RNF-03, RNF-04 |
| CA-07 | Fallo con datos anteriores de la misma ciudad identificados y fechados. | RF-10, RF-11, RNF-02 |
| CA-08 | Fallo sin caché y almacenamiento inaccesible, manteniendo la aplicación utilizable. | RF-10, RF-12, RNF-02 |
| CA-09 | Respuesta pendiente de otra ciudad que no modifica la selección actual. | RF-13, RNF-08 |
| CA-10 | Uso a 360 y 1920 píxeles, con teclado, etiquetas y foco visible. | RNF-05, RNF-06 |
| CA-11 | Regreso a una pestaña inactiva con el intervalo vencido. | RF-07 |
| CA-12 | Respuesta incompleta: dato ausente y recuperación de valores anteriores sin inventar lecturas. | RF-04, RF-10, RF-11 |
| CA-13 | Campo de búsqueda vacío que no inicia una solicitud ni altera la ciudad. | RF-02 |
| Revisión de arquitectura | Responsabilidades separadas y pruebas del adaptador. | RNF-01 |
| Revisión de integración | Atribución del proveedor y comunicación mediante HTTPS. | RF-14, RNF-07 |
| Revisión de compatibilidad | Flujo principal en navegadores de escritorio y móvil, registrando versiones. | RNF-09 |

Se agregarán comprobaciones de limpieza del temporizador, conservación de caché por variable, contenido corrupto y recuperación de almacenamiento. La integración comprobará también que una lectura cero válida no se confunda con un dato ausente.

## 5 Seguimiento y próximo entregable

Cada etapa avanzará por los estados **Pendiente**, **En curso** y **Completada**. Para marcarla como completada deberán cumplirse su criterio de cierre y sus verificaciones. Al actualizar el plan se registrarán las horas reales, los requisitos afectados y cualquier cambio de alcance; la documentación se mantendrá durante la construcción.

| Fecha | Registro | Estado de construcción |
|---|---|---|
| 28 de noviembre de 2026 | Plan inicial basado en el alcance, la SRS y las decisiones de frontend. | C1–C8 pendientes. |
| 28 de noviembre de 2026 | Se verificaron las responsabilidades, los contratos, las fechas por variable y los estados frente a la SRS. [Arquitectura](03-arquitectura.md) · [Modelo de diseño](03-modelo-diseno.md) · [Diseño de interfaz](03-diseno-interfaz.md). | C1 completada. C2–C8 pendientes. |
| 28 de noviembre de 2026 | Base de Vue, JavaScript, Vite y Tailwind. Se verificaron el servidor de desarrollo, la generación de estilos, la compilación y la apertura en Microsoft Edge. [Instrucciones de ejecución](../README.md). | C2 completada. C3–C8 pendientes. |
| 28 de noviembre de 2026 | Interfaz adaptable con buscador, cuatro controles y estados simulados. Pasaron 2 pruebas del coordinador y 6 pruebas en Microsoft Edge sobre la compilación de producción. [Implementación y verificación](05-implementacion-interfaz.md). | C3 completada. C4–C8 pendientes. |
| 28 de noviembre de 2026 | Se verificaron la búsqueda y el adaptador con 16 casos controlados y consultas reales en Node.js y Microsoft Edge. La compilación de producción pasó. [Integración y verificación](06-integracion-open-meteo.md). | C4 completada. C5–C8 pendientes. |
| 28 de noviembre de 2026 | Se conectó la pantalla a Open-Meteo y se verificaron los cuatro controles, los reintentos y el cambio de ciudad durante una consulta. Pasaron 21 pruebas de Vitest, 9 de Playwright y el flujo con la API real en Edge. [Implementación y evidencias](07-consultas-manuales.md). | C5 completada. C6–C8 pendientes. |
| 28 de noviembre de 2026 | Temporizador de cinco minutos y recuperación por ciudad y variable. Se verificaron el regreso a una pestaña visible, la recarga con datos guardados y el almacenamiento bloqueado. Pasaron 32 pruebas de Vitest y 12 de Playwright en Edge. [Implementación y evidencias](08-actualizacion-y-recuperacion.md). | C6 completada. C7–C8 pendientes. |
| 28 de noviembre de 2026 | Se aprobaron CA-01 a CA-13, con correcciones de foco, fechas visibles y búsqueda de homónimos. Pasaron 32 pruebas de Vitest y 18 de Playwright en cada motor. Se verificó el flujo real en Edge y se documentó el alcance de la emulación móvil. [Informe de verificación](07-resultados-pruebas-frontend.md). | C7 completada. C8 pendiente. |
| 28 de noviembre de 2026 | Se verificó la compilación limpia y se prepararon los paquetes de código y sitio, con instrucciones de reproducción y despliegue. [Guía de entrega](09-entrega-frontend.md). | C8 en curso. Pendiente publicar y verificar la URL. |
| 3 de diciembre de 2026 | Se fijó la entrega para el 5 de diciembre y se calendarizó el cierre de la documentación, el empaquetado y la publicación. [Cronograma del proyecto](01-plan-general-proyecto.md#71-calendarización). | C8 en curso. Pendiente empaquetar la versión rediseñada y comprobar la URL pública. |

Para cerrar C8 resta actualizar la documentación, regenerar los paquetes con el rediseño y verificarlos. La publicación y la verificación de la URL HTTPS dependen de que se confirme el alojamiento.
