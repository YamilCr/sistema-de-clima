# MyWeather — diseño de la interfaz principal

**Proyecto:** reingeniería de MyWeather  
**Etapa:** 3 — análisis y diseño  
**Versión:** 0.1 — propuesta de diseño  
**Estado:** documentado; interfaz y pruebas pendientes de implementación.

## 1. Propósito y alcance

Esta propuesta describe la pantalla principal para consultar información meteorológica desde una computadora o un teléfono. Traduce los requisitos de la [SRS](02-especificacion-requisitos-srs.md) y los bocetos visuales conversados en una estructura, comportamientos y estados verificables. Las ciudades, horas y valores incluidos en los ejemplos son ilustrativos.

El diseño sigue las decisiones confirmadas: la aplicación será pública, funcionará en el navegador y tendrá tres controles individuales —temperatura, humedad y viento— más un cuarto control para actualizar las tres variables. No se presenta aquí una funcionalidad ya implementada ni se incorporan autenticación o instalación como parte de esta versión.

## 2. Organización de la pantalla

La pantalla presenta, en orden de lectura:

1. **Encabezado:** nombre de la aplicación e identificador visual.
2. **Búsqueda de ciudad:** campo etiquetado, acción de búsqueda, resultados con información geográfica y mensajes de validación.
3. **Ubicación activa:** ciudad y, cuando estén disponibles, provincia o región y país. Se distingue de lo que la persona esté escribiendo en el buscador.
4. **Datos meteorológicos:** tres tarjetas con nombre de variable, valor, unidad, fecha de obtención, estado y su botón individual.
5. **Acción general:** botón «Actualizar todo».
6. **Información complementaria:** indicación de actualización automática cada cinco minutos y atribuciones de los datos y sus fuentes.

La ilustración meteorológica y los colores son recursos visuales secundarios: los datos, sus unidades y los estados deben poder entenderse sin depender de ellos.

### 2.1. Vista de computadora

En una pantalla amplia se propone un contenido centrado con buscador superior, identificación de la ciudad y tres tarjetas dispuestas en una fila. El botón «Actualizar todo» se ubica después de las tarjetas. El contenido debe mantener un ancho cómodo de lectura y aprovechar el espacio sin estirar las tarjetas indefinidamente.

```text
┌──────────────────────────── MyWeather ────────────────────────────┐
│ Ciudad: [ Buscar una ciudad...                       ] [Buscar]  │
│                                                                    │
│ Comodoro Rivadavia, Chubut, Argentina                              │
│                                                                    │
│ ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐    │
│ │ Temperatura     │  │ Humedad         │  │ Viento          │    │
│ │ 18 °C           │  │ 58 %            │  │ 24 km/h         │    │
│ │ Consultado 14:30│  │ Consultado 14:30│  │ Consultado 14:30│    │
│ │ [Actualizar]    │  │ [Actualizar]    │  │ [Actualizar]    │    │
│ └─────────────────┘  └─────────────────┘  └─────────────────┘    │
│                         [ Actualizar todo ]                        │
│              Actualización automática cada 5 minutos               │
│                                               Datos: Open-Meteo    │
└────────────────────────────────────────────────────────────────────┘
```

La acción «Buscar» corresponde al buscador y es independiente de los cuatro controles de actualización meteorológica. El texto del ejemplo no representa datos reales.

### 2.2. Vista de teléfono

Se conserva el mismo orden, con el buscador a todo el ancho disponible, la ubicación activa y las tarjetas apiladas. Cada botón queda asociado visualmente a su tarjeta; «Actualizar todo» se muestra después de las tres. La página puede desplazarse verticalmente para conservar una tipografía y controles legibles.

```text
┌─────────────────────────────┐
│ MyWeather                   │
│ Ciudad                      │
│ [ Buscar ciudad...        ] │
│ [ Buscar                  ] │
│ Comodoro Rivadavia          │
│ Chubut, Argentina           │
│ ┌─────────────────────────┐ │
│ │ Temperatura      18 °C  │ │
│ │ Consultado 14:30        │ │
│ │ [Actualizar temperatura]│ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ Humedad          58 %   │ │
│ │ [Actualizar humedad]    │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ Viento         24 km/h  │ │
│ │ [Actualizar viento]     │ │
│ └─────────────────────────┘ │
│ [ Actualizar todo          ] │
│ Datos: Open-Meteo           │
└─────────────────────────────┘
```

El esquema resume la organización: en la implementación, las tres tarjetas tendrán su propia fecha y estado como en la vista amplia. Las dimensiones exactas y los puntos de cambio se ajustarán durante el desarrollo; se comprobarán, como mínimo, los anchos de 360 y 1920 píxeles previstos en la SRS.

## 3. Búsqueda y selección de ciudad

El campo identifica su propósito con una etiqueta visible, por ejemplo «Ciudad». Una búsqueda vacía muestra «Ingresá una ciudad para buscar» y no consulta al proveedor ni cambia la ubicación activa. Mientras se buscan coincidencias, la zona de resultados indica «Buscando ciudades…».

Las coincidencias se presentan como opciones que puedan elegirse con teclado o puntero. Cuando estén disponibles, se incluyen región y país para diferenciar nombres iguales. Si no hay resultados, se muestra «No encontramos ciudades con ese nombre» y se conserva la ubicación activa. Un error de búsqueda comunica el problema y ofrece reintentar; no cambia la ciudad activa.

Al seleccionar un resultado se muestra la ubicación elegida y comienza su consulta. Si una respuesta anterior llega después del cambio de ciudad, no debe presentarse bajo la nueva ubicación. Durante una consulta el buscador debe seguir disponible para elegir otra ciudad.

## 4. Tarjetas y actualizaciones

Cada tarjeta contiene un nombre visible, valor con unidad, fecha u hora de obtención, estado de la consulta y botón identificado. Las unidades son **°C**, **%** y **km/h**. Si una variable no está disponible, se escribe «No disponible»; no se reemplaza por cero.

| Acción | Efecto esperado en pantalla |
|---|---|
| Actualizar temperatura | Se actualizan solo la temperatura y su fecha; humedad y viento mantienen sus valores y fechas. |
| Actualizar humedad | Se actualizan solo la humedad y su fecha; temperatura y viento se mantienen. |
| Actualizar viento | Se actualizan solo el viento y su fecha; temperatura y humedad se mantienen. |
| Actualizar todo | Se consultan las tres variables y se actualizan las disponibles para la ciudad activa. |
| Actualización automática | Se solicita una actualización general cada cinco minutos mientras la aplicación esté abierta y activa, con las limitaciones del navegador descritas en la SRS. |

Cuando las tres variables comparten fecha, puede mostrarse una sola indicación común si es clara su relación con las tres. Cuando sus fechas difieren después de una actualización individual, se mostrarán por separado. «Consultado» indica la hora en que la aplicación obtuvo la respuesta; si se muestra también la hora del dato del proveedor, tendrá una etiqueta diferenciada. Las horas deben presentarse de manera coherente e incluir la fecha cuando sea necesaria para evitar ambigüedad.

Las acciones no deben generar solicitudes simultáneas duplicadas para el mismo dato. Un botón puede indicar su operación en curso y evitar un segundo envío equivalente; el buscador y las demás acciones que no generen duplicados deben permanecer utilizables. La lógica de coordinación define cómo se resuelven las operaciones concurrentes.

## 5. Estados y mensajes

Los textos siguientes son ejemplos de redacción; deben adecuarse al contexto real sin ocultar fallos ni afirmar datos que no se hayan recibido.

| Situación | Presentación prevista | Acción disponible |
|---|---|---|
| Consulta inicial o general en curso | Estado visible «Consultando clima…» sin inventar valores. Si hay valores anteriores, mantenerlos identificados con su fecha. | El buscador sigue disponible; evitar un envío duplicado. |
| Actualización individual en curso | Indicación de carga en la tarjeta correspondiente; las otras mantienen sus valores y fechas. | El buscador y acciones compatibles siguen disponibles. |
| Sin resultados de ciudad | «No encontramos ciudades con ese nombre». | Corregir la búsqueda; se mantiene la ciudad activa. |
| Consulta fallida sin datos guardados | «No pudimos obtener el clima. No hay datos disponibles». | «Reintentar». |
| Consulta fallida con datos guardados de esa ciudad | Aviso «No pudimos actualizar. Mostramos datos anteriores» y fecha para cada valor afectado. | «Reintentar» y buscar otra ciudad. |
| Variable ausente en la respuesta | «No disponible» para esa variable. Si existe un dato anterior de esa ciudad, mostrarlo como desactualizado con su fecha. | Reintentar la variable o actualizar todo. |
| Almacenamiento local inaccesible | Mantener la consulta en memoria. Informar si la limitación afecta la disponibilidad de datos anteriores. | Continuar consultando mientras sea posible. |

El estado de error no debe describirse únicamente mediante color o iconos. Un valor guardado solo puede mostrarse para la ciudad y variable a las que pertenece. Un dato anterior se presenta como tal, nunca como una consulta nueva exitosa.

## 6. Identidad visual y accesibilidad

Se propone seguir los bocetos: fondo azul oscuro, superficies diferenciadas para las tarjetas, texto claro, detalles celestes y un icono meteorológico en tonos cálidos. La versión final puede ajustar tonos y proporciones para asegurar la legibilidad. Se buscarán nombres y controles claros, separación suficiente y jerarquía visual entre ciudad, valores y acciones.

El diseño se implementará con HTML semántico y etiquetas para el buscador y botones. Los nombres accesibles deben distinguir «Actualizar temperatura», «Actualizar humedad», «Actualizar viento» y «Actualizar todo», incluso si visualmente se abrevia un texto. El recorrido con teclado tendrá un orden lógico y foco visible. Los mensajes de carga y error deben poder percibirse mediante tecnologías de asistencia, evitando anuncios repetitivos innecesarios en las actualizaciones automáticas.

El pie tendrá enlaces visibles a [Open-Meteo](https://open-meteo.com/) como fuente meteorológica y a la licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se indicarán los cambios realizados en los datos cuando corresponda. La búsqueda utiliza datos de [GeoNames](https://www.geonames.org/); se incluirá el crédito correspondiente y se comprobarán sus condiciones de atribución y las del proveedor antes de publicar. El texto abreviado del esquema de la sección 2 no sustituye esta atribución completa.

La fuente, los colores y los tamaños definitivos se verificarán en la aplicación construida. Los bocetos no constituyen por sí solos una prueba de contraste, usabilidad o compatibilidad.

## 7. Verificación prevista y trazabilidad

Los siguientes puntos son criterios de revisión futuros, no resultados obtenidos:

| Aspecto | Comprobación | Requisitos de la SRS |
|---|---|---|
| Inicio y datos | Mostrar Comodoro Rivadavia y las tres variables con sus unidades ante respuestas válidas. | RF-01, RF-04; CA-01 |
| Búsqueda | Probar campo vacío, sin coincidencias y con ciudades homónimas; seleccionar una. | RF-02, RF-03; CA-02, CA-03, CA-13 |
| Cuatro controles | Verificar por separado cada variable y después la acción general, incluyendo sus fechas. | RF-05, RF-06, RF-08; CA-04, CA-05 |
| Consulta lenta o interrupción del servicio | Comprobar carga visible, buscador utilizable, error y reintento, con y sin datos guardados. | RF-09–RF-12; CA-06–CA-08 |
| Cambio de ciudad | Retrasar una respuesta previa y comprobar que no sobrescriba la ciudad activa. | RF-13; CA-09 |
| Actualización periódica | Usar un reloj controlado y comprobar el regreso tras una pestaña inactiva. | RF-07; CA-05, CA-11 |
| Datos parciales | Simular una variable ausente y, por separado, un valor anterior de la misma ciudad. | RF-04, RF-11; CA-12 |
| Pantallas y teclado | Revisar 360 y 1920 píxeles sin desplazamiento horizontal; recorrer el flujo mediante teclado y foco visible. | RNF-05, RNF-06; CA-10 |
| Proveedor | Comprobar los enlaces a Open-Meteo y CC BY 4.0, los créditos de las fuentes, la indicación de cambios cuando corresponda y las condiciones antes de publicar. | RF-14 |

## 8. Relación con los bocetos

Los bocetos gráficos generados durante la definición visual representan una alternativa de escritorio y otra de teléfono. Son referencias de estilo y composición; los comportamientos, mensajes, fechas por variable y criterios de aceptación se rigen por esta especificación y la SRS. Su contenido climático es ilustrativo.

- [Boceto para computadora](imagenes/boceto-escritorio.png).
- [Boceto para teléfono](imagenes/boceto-celular.png).

