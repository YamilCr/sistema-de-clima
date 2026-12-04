# MyWeather — especificación de requisitos de software

**Institución:** Universidad Nacional de la Patagonia San Juan Bosco — Facultad de Ingeniería  
**Asignatura:** Ingeniería de Software  
**Proyecto:** reingeniería de MyWeather  
**Etapa:** 2 — Ingeniería de requisitos y alcance  
**Versión:** 0.6 — borrador de trabajo  
**Fecha:** 3 de diciembre de 2026  
**Responsable:** pendiente de consignar para la presentación final.  
**Estado:** decisiones de acceso, dispositivos y controles confirmadas; metas técnicas sujetas a revisión.

## Índice

1. Introducción: propósito, ámbito, definiciones y referencias.
2. Descripción general: perspectiva, funciones, usuarios, restricciones y evolución.
3. Requisitos funcionales y reglas de consulta.
4. Requisitos no funcionales.
5. Interfaces y datos.
6. Escenarios de aceptación.
7. Trazabilidad.
8. Preguntas abiertas.
9. Registro de cambios.
10. Arquitectura de referencia.

## 1. Introducción

### 1.1. Propósito

Esta especificación define el comportamiento previsto de la nueva aplicación web del clima y los criterios que permitirán verificarlo. Es la base para el diseño, la implementación y las pruebas. Está destinada a quienes participan en el análisis, el desarrollo, las pruebas y la evaluación del proyecto.

### 1.2. Ámbito del sistema

MyWeather permitirá consultar desde un navegador la temperatura, la humedad relativa y la velocidad del viento de una ciudad. La solución reimplementará la aplicación de escritorio original y ofrecerá búsqueda de ciudades y actualización manual y automática. Su acceso será público; la gestión de suscripciones a la red del cliente queda fuera del alcance de esta versión. El [documento de alcance](02-alcance.md) detalla sus límites y entregables.

### 1.3. Definiciones, acrónimos y abreviaturas

| Término | Definición en este documento |
|---|---|
| Aplicación de una sola página (SPA) | Aplicación web cuya interfaz se actualiza en el navegador sin requerir una página independiente para cada operación. |
| API | Interfaz mediante la cual un programa solicita datos o servicios a otro sistema. |
| Geocodificación | Búsqueda de una ubicación por nombre para obtener, entre otros datos, sus coordenadas geográficas. |
| Proveedor meteorológico | Servicio externo que facilita información sobre el clima; el proveedor inicial previsto es Open-Meteo. |
| Lectura anterior | Último valor válido conservado para una ciudad y variable, identificado con su fecha y como potencialmente desactualizado cuando corresponda. |
| Fecha de obtención | Instante en que la aplicación recibe una respuesta; se distingue de la fecha de validez informada por el proveedor. |
| SRS | Especificación de requisitos de software. |
| RF / RNF / CA | Identificadores de requisito funcional, requisito no funcional y criterio de aceptación, respectivamente. |

### 1.4. Referencias

- Consigna «Propuesta de Trabajo para examen libre» y código original suministrado en `MyWeather.zip`.
- [Informe de ingeniería inversa](../analisis-myweather/informe-ingenieria-inversa.md) y [documento de alcance](02-alcance.md).
- [Diseño de arquitectura](03-arquitectura.md), [modelo de diseño](03-modelo-diseno.md) y [diseño de interfaz](03-diseno-interfaz.md).
- Ejemplo de SRS suministrado como referencia de organización: `G1 - SRS-830.docx.pdf`. Su contenido corresponde a otro proyecto y no constituye un requisito de MyWeather.

Los requisitos marcados como **propuesta** precisan decisiones que la consigna no establece literalmente. La organización toma el ejemplo como referencia y no supone una declaración de conformidad formal con una norma.

## 2. Descripción general

### 2.1. Perspectiva del producto

Aplicación web de una sola página que permite consultar temperatura, humedad y velocidad del viento de una ciudad, mediante un proveedor meteorológico externo. Será una reimplementación del producto original Java/Swing. La arquitectura prevista usa Vue 3, Vite y Tailwind CSS, y Open-Meteo como proveedor inicial; no se prevé desarrollar un servidor propio para el alcance actual.

### 2.2. Funciones generales

La aplicación seleccionará una ciudad inicial, permitirá buscar y seleccionar otra, mostrará las tres variables meteorológicas, ofrecerá actualizaciones individuales y generales y efectuará consultas automáticas. También informará los estados de carga y error y conservará el último resultado válido cuando el almacenamiento local esté disponible. Los detalles y las condiciones verificables se establecen en las secciones 3 a 6.

### 2.3. Características de los usuarios y entorno

- **Usuario de consulta:** busca una ciudad y consulta el clima desde el navegador de una computadora o teléfono.
- **Responsable de mantenimiento:** modifica, prueba y publica la aplicación y su documentación.
- **Proveedor externo:** ofrece servicios de búsqueda de ubicaciones y datos meteorológicos.
- Se requiere un navegador moderno con JavaScript; la consulta de datos nuevos requiere conexión a la red y acceso al proveedor. El almacenamiento local depende de que el navegador lo permita.

### 2.4. Restricciones de diseño y operación

La versión prevista utiliza Vue 3, JavaScript, Vite y Tailwind CSS; consulta Open-Meteo por HTTPS desde el navegador y se distribuirá como aplicación web con alojamiento estático. El proveedor, la conectividad, la disponibilidad del navegador y sus políticas de almacenamiento son dependencias externas. No se prevé un servidor propio ni una base de datos central para el alcance actual. Estos son criterios de diseño del proyecto, cuya aplicación se verificará al implementar la solución.

### 2.5. Supuestos y dependencias

- **A01 — Suscripción y acceso:** el usuario confirmó que la aplicación será pública. La gestión de suscripciones a la red del cliente queda fuera de este producto; el sitio no limita el acceso solo a personas suscriptas.
- **A02 — Dispositivos:** el usuario confirmó que una interfaz adaptable a distintas pantallas satisface el alcance de esta versión. La descarga o instalación queda como una posible mejora futura, sin compromiso de implementación en esta entrega.
- **A03 — Proveedor:** Open-Meteo se propone para uso académico no comercial, sujeto a verificar sus condiciones, límites y atribución. Las condiciones actuales deben revisarse antes de publicar.
- **A04 — Actualización:** los cinco minutos son el intervalo de consulta de la aplicación mientras está abierta; el navegador puede retrasar temporizadores en segundo plano. No se asegura la actualización con la página cerrada ni un dato nuevo en cada consulta.
- **A05 — Confirmación:** los valores, plazos de espera y metas medibles indicados como propuesta deben revisarse al acordar el alcance final; no son garantías del proveedor.

### 2.6. Posible evolución futura

La descarga o instalación como aplicación es una mejora posible para una etapa posterior; no forma parte de los compromisos de la versión actual. Cualquier incorporación futura se evaluará mediante gestión de cambios y requerirá actualizar alcance, requisitos y planificación.

## 3. Requisitos funcionales

Prioridad: **Alta** = necesaria para el alcance inicial; **Media** = necesaria para el manejo de fallos o una decisión de diseño propuesta. Todos forman parte de esta versión propuesta.

### 3.1. Fichas de requisitos funcionales

#### RF-01 — Ciudad inicial

**Identificación:** RF-01  
**Nombre:** Ciudad inicial.  
**Descripción:** Al abrir la aplicación, seleccionar Comodoro Rivadavia, Argentina, por defecto y comenzar una consulta de sus datos.  
**Datos específicos:** Ciudad inicial y datos meteorológicos de Comodoro Rivadavia.  
**Prioridad:** Alta.  
**Origen:** Sistema original; propuesta para la carga inicial.

#### RF-02 — Buscar ciudades

**Identificación:** RF-02  
**Nombre:** Buscar ciudades.  
**Descripción:** Permitir buscar una ciudad por nombre y mostrar las coincidencias disponibles. Cuando la información exista, incluir provincia o región y país para distinguir nombres iguales. Si el campo está vacío, solicitar un nombre sin iniciar la búsqueda ni cambiar la ciudad activa.  
**Datos específicos:** Nombre ingresado; coincidencias con región y país cuando estén disponibles.  
**Prioridad:** Alta.  
**Origen:** Consigna: indicar la ciudad; propuesta de validación.

#### RF-03 — Seleccionar una ciudad

**Identificación:** RF-03  
**Nombre:** Seleccionar una ciudad.  
**Descripción:** Permitir seleccionar una coincidencia y consultar el clima de la ciudad seleccionada; si no hay coincidencias, informar el resultado sin alterar la ciudad activa.  
**Datos específicos:** Coincidencia elegida, identidad y coordenadas de la ciudad.  
**Prioridad:** Alta.  
**Origen:** Consigna; propuesta de interacción.

#### RF-04 — Visualizar datos meteorológicos

**Identificación:** RF-04  
**Nombre:** Visualizar datos meteorológicos.  
**Descripción:** Mostrar temperatura en °C, humedad relativa en % y velocidad del viento en km/h para la ciudad activa. Si una variable no está disponible, identificarla como no disponible y nunca sustituirla por cero. Si se muestra un valor anterior de esa variable, distinguirlo como desactualizado según RF-11.  
**Datos específicos:** Temperatura en °C, humedad relativa en % y viento en km/h de la ciudad activa.  
**Prioridad:** Alta.  
**Origen:** Sistema original y requerimiento de viento.

#### RF-05 — Actualizar una variable

**Identificación:** RF-05  
**Nombre:** Actualizar una variable.  
**Descripción:** Ofrecer tres botones identificables para actualizar temperatura, humedad y viento individualmente. La actualización individual modifica en pantalla solo la variable solicitada y su fecha; las demás conservan sus valores y fechas. La implementación puede utilizar una respuesta que contenga todas las variables.  
**Datos específicos:** Variable seleccionada, valor y fecha de obtención; valores y fechas de las otras variables.  
**Prioridad:** Alta.  
**Origen:** Controles originales, requerimiento de viento y comportamiento confirmado por el usuario.

#### RF-06 — Actualizar todos los valores

**Identificación:** RF-06  
**Nombre:** Actualizar todos los valores.  
**Descripción:** Ofrecer un cuarto botón, «Actualizar todo», que solicite y actualice las tres variables para la ciudad activa.  
**Datos específicos:** Ciudad activa y tres variables meteorológicas.  
**Prioridad:** Alta.  
**Origen:** Consigna: cuarto botón.

#### RF-07 — Actualizar automáticamente

**Identificación:** RF-07  
**Nombre:** Actualizar automáticamente.  
**Descripción:** Iniciar una actualización general cada cinco minutos mientras la aplicación esté abierta y activa. Tras volver a una pestaña suspendida o inactiva, comprobar la antigüedad y consultar si venció el intervalo. Limpiar el temporizador al dejar de utilizar la vista.  
**Datos específicos:** Intervalo de cinco minutos, estado de la aplicación y momento de la última acción general.  
**Prioridad:** Alta.  
**Origen:** Consigna; A04.

#### RF-08 — Mostrar fecha de obtención

**Identificación:** RF-08  
**Nombre:** Mostrar fecha de obtención.  
**Descripción:** Mostrar cuándo se obtuvo cada valor. Se puede usar una fecha compartida si todas las variables proceden de la misma consulta; después de una actualización individual, las fechas de las variables deben seguir siendo distinguibles.  
**Datos específicos:** Fecha de obtención de cada valor y, cuando corresponda, fecha compartida.  
**Prioridad:** Media.  
**Origen:** Propuesta de transparencia del dato.

#### RF-09 — Informar el estado de carga

**Identificación:** RF-09  
**Nombre:** Informar el estado de carga.  
**Descripción:** Durante una búsqueda o consulta, mostrar una indicación de carga y mantener la interfaz disponible para otras acciones posibles.  
**Datos específicos:** Estado de búsqueda o consulta e indicación visual de carga.  
**Prioridad:** Alta.  
**Origen:** Problemas de falta de respuesta y congelamiento.

#### RF-10 — Informar errores y permitir reintento

**Identificación:** RF-10  
**Nombre:** Informar errores y permitir reintento.  
**Descripción:** Ante error de red, tiempo de espera agotado o respuesta inválida, mostrar un mensaje comprensible y una opción de reintentar. Si no hay datos anteriores utilizables, informar que no hay datos disponibles.  
**Datos específicos:** Tipo de fallo, mensaje comprensible, acción de reintento y disponibilidad de datos anteriores.  
**Prioridad:** Alta.  
**Origen:** Problemas informados; propuesta de manejo de errores.

#### RF-11 — Conservar últimos valores válidos

**Identificación:** RF-11  
**Nombre:** Conservar últimos valores válidos.  
**Descripción:** Guardar en el navegador el último valor obtenido con éxito por ciudad y variable, junto con su fecha. Si falla una consulta posterior y existen valores guardados de esa misma ciudad, mostrarlos identificados como potencialmente desactualizados.  
**Datos específicos:** Identidad de ciudad, variable, último valor válido y fecha de obtención.  
**Prioridad:** Media.  
**Origen:** Propuesta de degradación controlada.

#### RF-12 — Continuar ante errores de almacenamiento

**Identificación:** RF-12  
**Nombre:** Continuar ante errores de almacenamiento.  
**Descripción:** Si el almacenamiento local no está disponible o falla, continuar la consulta en memoria e informar únicamente si afecta la disponibilidad de datos; no bloquear la interfaz.  
**Datos específicos:** Estado del almacenamiento local y datos conservados en memoria.  
**Prioridad:** Media.  
**Origen:** Propuesta de robustez.

#### RF-13 — Mantener la coherencia de la ciudad activa

**Identificación:** RF-13  
**Nombre:** Mantener la coherencia de la ciudad activa.  
**Descripción:** Al cambiar de ciudad, impedir que una respuesta pendiente de otra ciudad sustituya los datos de la ciudad activa. No etiquetar un valor guardado de una ciudad como perteneciente a otra.  
**Datos específicos:** Ciudad activa, identidad de la solicitud y ciudad asociada a cada valor.  
**Prioridad:** Alta.  
**Origen:** Propuesta de consistencia.

#### RF-14 — Atribuir al proveedor de datos

**Identificación:** RF-14  
**Nombre:** Atribuir al proveedor de datos.  
**Descripción:** Mostrar la atribución correspondiente al proveedor meteorológico de acuerdo con sus condiciones vigentes.  
**Datos específicos:** Identificación y atribución del proveedor conforme a sus condiciones vigentes.  
**Prioridad:** Alta.  
**Origen:** Dependencia del proveedor.

### 3.2. Reglas de consulta y estado

1. La aplicación consulta el clima usando la ubicación seleccionada; la búsqueda de ciudades y la consulta de clima son operaciones diferenciadas.
2. El temporizador de cinco minutos se aplica a la actualización general. Como propuesta, se cuenta desde el inicio de la última acción general, sea automática o manual; si esta se incorpora a una solicitud individual ya en curso, se cuenta desde esa incorporación. Una repetición de la acción general mientras está pendiente comparte el resultado sin reiniciar el intervalo. Una consulta individual tampoco lo reinicia. Las acciones no deben provocar solicitudes simultáneas duplicadas para el mismo dato; la implementación coordinará o cancelará solicitudes y mantendrá el resultado coherente.
3. La fecha de obtención identifica cuándo respondió la consulta en la aplicación. Si el proveedor devuelve una fecha para el dato meteorológico, conservarla separadamente; no presentar la fecha de consulta como si fuera la hora de medición.
4. Un resultado guardado solo se recupera si corresponde a la ciudad y variable. Si el navegador borra o no permite el almacenamiento, no se garantiza que exista un resultado anterior.
5. Las condiciones meteorológicas de Open-Meteo se basan en modelos; una consulta exitosa no implica que el proveedor haya generado información nueva desde la consulta previa.

## 4. Requisitos no funcionales

Las cifras que siguen son **metas de diseño propuestas**, no resultados medidos ni acuerdos de nivel de servicio. Se comprobarán en el entorno de pruebas definido durante la implementación.

| ID | Atributo y requisito | Método de verificación previsto |
|---|---|---|
| RNF-01 | **Mantenibilidad:** separar presentación, coordinación de consultas y acceso a datos; la transformación de Open-Meteo estará concentrada en un adaptador o módulo equivalente. | Inspección del código y prueba aislada de la transformación con respuestas de ejemplo. |
| RNF-02 | **Disponibilidad y recuperación:** si el proveedor falla, la página debe informar el fallo y conservar la posibilidad de reintentar; RF-11 se aplicará si existen datos guardados. No se promete un porcentaje de disponibilidad. | Simular un fallo del proveedor con y sin datos guardados; verificar mensaje, reintento y etiquetado. |
| RNF-03 | **Tiempo de espera:** como meta inicial, interrumpir cada solicitud a los 10 segundos y presentar el error de RF-10. Este valor se revisará según las pruebas. | Simular una solicitud sin respuesta y verificar el cambio de estado en torno al límite configurado. |
| RNF-04 | **Capacidad de respuesta:** iniciar la indicación de carga sin esperar la respuesta de la red y permitir interactuar con el buscador durante una solicitud pendiente. | Mantener una solicitud simulada sin resolver y comprobar que la vista muestra carga y el buscador responde. |
| RNF-05 | **Adaptabilidad:** presentar la interfaz sin pérdida de controles ni desplazamiento horizontal en anchos de referencia de 360 y 1920 píxeles. | Revisar en navegador ambos tamaños y verificar que todos los controles sean utilizables. |
| RNF-06 | **Accesibilidad básica:** permitir operar búsqueda y botones con teclado, con etiquetas comprensibles y foco visible. | Recorrer los controles mediante teclado y verificar etiquetas y foco. |
| RNF-07 | **Seguridad de comunicación:** utilizar HTTPS para acceder al proveedor y no incluir credenciales secretas en el código distribuido al navegador. | Revisar las URL y la configuración incluida en la versión de producción. |
| RNF-08 | **Uso de recursos:** liberar temporizadores y evitar respuestas obsoletas o solicitudes duplicadas según RF-13 y la regla 2 de la sección 3.2. | Pruebas con solicitudes controladas y desmontaje de la vista. |
| RNF-09 | **Compatibilidad:** funcionar en versiones actuales de Chrome, Edge o Firefox en computadora y en un navegador móvil moderno; las versiones concretas probadas se registrarán en el informe de pruebas. | Registrar navegador, versión, dispositivo y resultado de los escenarios principales. |

## 5. Interfaces y datos

### 5.1. Interfaz de usuario

La pantalla principal presenta un buscador, ciudad activa, tres indicadores meteorológicos, tres controles individuales, un control «Actualizar todo», estados de carga y error, fecha de los datos y atribución del proveedor. El boceto acordado es una referencia visual; la legibilidad y los requisitos de esta especificación prevalecen sobre los valores ilustrativos del boceto.

### 5.2. Interfaz externa

El servicio de geocodificación recibe un término de búsqueda y proporciona coincidencias y coordenadas. El servicio meteorológico recibe coordenadas y proporciona variables actuales. Ambas interfaces se consultarán mediante HTTPS desde el navegador, sujetas a las condiciones del proveedor y a la conectividad. Una respuesta incompleta o incorrecta debe manejarse sin presentar valores inventados.

### 5.3. Modelo conceptual mínimo

- **Ciudad:** identificador o combinación estable de ubicación, nombre, región o provincia cuando exista, país, latitud y longitud.
- **Valor meteorológico:** ciudad, variable, valor, unidad, fecha de obtención y, si existe, fecha del dato proporcionada por el servicio.
- **Estado de consulta:** inicial, cargando, disponible o error; el valor anterior se mantiene separado del estado de una nueva consulta.

No se prevé una base de datos propia ni almacenamiento sincronizado entre dispositivos.

## 6. Escenarios de aceptación

La tabla define los resultados esperados. La etapa C7 registra el resultado observado, la fecha, la versión y la evidencia de cada caso. [Informe de verificación](07-resultados-pruebas-frontend.md).

| ID | Escenario | Resultado esperado | Requisitos |
|---|---|---|---|
| CA-01 | Abrir la aplicación con respuestas válidas de prueba. | Aparece Comodoro Rivadavia y se muestran las tres variables con sus unidades. | RF-01, RF-04 |
| CA-02 | Buscar una ciudad con varias coincidencias y elegir una. | Se distinguen las ubicaciones y se muestran datos de la selección. | RF-02, RF-03 |
| CA-03 | Buscar un nombre sin coincidencias. | Se informa que no hubo resultados y se conserva la ciudad activa. | RF-03 |
| CA-04 | Pulsar el control individual de temperatura con una respuesta válida. | Se actualiza temperatura y su fecha; humedad y viento conservan valores y fechas. Repetir para las otras dos variables. | RF-05, RF-08 |
| CA-05 | Pulsar «Actualizar todo» o avanzar cinco minutos con reloj controlado. | Se solicitan y actualizan las tres variables; no se crean consultas simultáneas duplicadas. | RF-06, RF-07, RNF-08 |
| CA-06 | Simular una red lenta o un proveedor que no responde. | Se ve la carga, el buscador sigue disponible y, al alcanzar el tiempo configurado, se muestra error con opción de reintentar. | RF-09, RF-10, RNF-03, RNF-04 |
| CA-07 | Consultar una ciudad con valores guardados y simular un fallo. | Se indica el fallo y se muestran los valores anteriores de esa ciudad con aviso de que pueden estar desactualizados. | RF-10, RF-11 |
| CA-08 | Simular error sin valores guardados o almacenamiento inaccesible. | Se informa que no hay datos disponibles cuando corresponda; la aplicación permite reintentar sin bloquearse. | RF-10, RF-12 |
| CA-09 | Cambiar de ciudad antes de que responda la consulta anterior. | La respuesta anterior no reemplaza los datos de la nueva ciudad. | RF-13 |
| CA-10 | Inspeccionar la interfaz a 360 y 1920 píxeles y recorrerla con teclado. | Se accede a controles y datos sin desplazamiento horizontal, con foco visible. | RNF-05, RNF-06 |
| CA-11 | Volver a la aplicación luego de que el navegador haya retrasado un temporizador y hayan pasado más de cinco minutos. | Se comprueba la antigüedad y se inicia una actualización si corresponde. | RF-07 |
| CA-12 | Recibir una respuesta sin una de las variables. | La variable ausente se identifica como no disponible; no se presenta como cero ni como una lectura exitosa. Si existe un valor anterior de esa ciudad, se muestra como desactualizado. | RF-04, RF-10, RF-11 |
| CA-13 | Solicitar una búsqueda con el campo vacío. | Se pide ingresar una ciudad, sin consultar al proveedor ni modificar la ciudad activa. | RF-02 |

## 7. Trazabilidad resumida

| Necesidad o hallazgo | Requisitos relacionados |
|---|---|
| Temperatura y humedad existentes | RF-01, RF-04, RF-05 |
| Incorporar viento | RF-04, RF-05 |
| Actualizar todos los valores | RF-06 |
| Elegir ciudad | RF-02, RF-03, RF-13 |
| Actualizar cada cinco minutos | RF-07 |
| Sin retroalimentación o interfaz bloqueada: informe H01–H03 | RF-09, RF-10, RNF-03, RNF-04 |
| Mantenibilidad: informe H04 y consigna | RNF-01 |
| Disponibilidad y dependencia externa: informe H07 y consigna | RF-10–RF-12, RNF-02, RNF-03 |
| Uso en otros dispositivos | RNF-05, RNF-09; instalación posible a futuro, fuera del alcance actual según A02 |

## 8. Preguntas abiertas

El inicio y el plazo de entrega están confirmados y se registran en el [cronograma del proyecto](01-plan-general-proyecto.md#71-calendarización).

1. ¿Cuántas horas hay disponibles para el cierre y cuándo será la defensa?
2. ¿Qué valores finales se acordarán para las metas técnicas propuestas, como el tiempo de espera de las solicitudes? Se revisarán con los resultados de las pruebas.

## 9. Registro de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 0.1 | 28/11/2026 | Borrador inicial de requisitos y escenarios de aceptación. |
| 0.2 | 28/11/2026 | El usuario confirma acceso público, interfaz adaptable suficiente e instalación como posibilidad futura; se confirma que cada control individual actualiza solo su variable. |
| 0.3 | 28/11/2026 | Se precisa el inicio del intervalo cuando una acción general se incorpora a una consulta individual en curso, de acuerdo con el modelo de diseño. |
| 0.4 | 28/11/2026 | Se aclara que una repetición de la actualización general pendiente comparte la respuesta sin reiniciar el intervalo. |
| 0.5 | 28/11/2026 | Se reorganiza la especificación a partir del ejemplo aportado y se incorporan glosario, perspectiva general y fichas de requisitos. |
| 0.6 | 03/12/2026 | Se enlaza el cronograma con las fechas de inicio y entrega confirmadas. |

## 10. Arquitectura de referencia

La solución prevista se organiza en componentes de presentación, coordinación de consultas, un servicio de búsqueda de ciudades, un adaptador para el proveedor meteorológico y almacenamiento local. El navegador se comunicará directamente con el proveedor mediante HTTPS; la distribución se realizará desde un alojamiento estático. El [documento de arquitectura](03-arquitectura.md) desarrolla las responsabilidades, dependencias y decisiones de calidad. Esta descripción es una propuesta de diseño pendiente de implementación y validación.

