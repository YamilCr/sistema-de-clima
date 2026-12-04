# MyWeather — plan general del proyecto

**Institución:** Universidad Nacional de la Patagonia San Juan Bosco  
**Unidad académica:** Facultad de Ingeniería  
**Asignatura:** Ingeniería de Software  
**Proyecto:** reingeniería de MyWeather  
**Etapa:** planificación y seguimiento del proceso completo  
**Versión:** 0.6 — borrador de trabajo  
**Fecha de referencia:** 3 de diciembre de 2026  
**Responsable:** pendiente de consignar.

## 1. Introducción

### 1.1. Propósito del plan

Organizar las actividades, los recursos, los riesgos y el seguimiento necesarios para desarrollar y presentar el trabajo final de MyWeather. El plan abarca desde la ingeniería inversa de la aplicación original hasta la entrega de la documentación, la aplicación y la defensa presencial.

La organización de este documento toma como referencia el ejemplo académico «Documento de Plan de Proyecto», suministrado para este trabajo. La consigna y las decisiones adoptadas para MyWeather determinan el alcance del proyecto; el ejemplo corresponde a otro sistema y no impone sus funcionalidades, roles ni estimaciones.

### 1.2. Objetivo y alcance

El proyecto propone reemplazar la aplicación original de escritorio por una aplicación web de consulta meteorológica que permita seleccionar una ciudad y visualizar temperatura, humedad y viento. También debe corregir los problemas de respuesta identificados, incorporar la actualización general y periódica, y documentar la reingeniería con atención a la mantenibilidad y la disponibilidad.

La aplicación se plantea pública, accesible desde navegadores en distintas pantallas y conectada a un proveedor externo. La administración de suscripciones, la autenticación, un servidor propio y la instalación como aplicación quedan fuera de esta versión. La instalación se conserva como una posible mejora futura. El alcance detallado y las condiciones de aceptación se encuentran en el [documento de alcance](02-alcance.md) y la [SRS](02-especificacion-requisitos-srs.md).

## 2. Organización del proyecto

Las responsabilidades se presentan por función y pueden ser asumidas por una misma persona. Sus responsables efectivos y la distribución del trabajo aún deben consignarse.

| Función | Responsabilidades | Responsable |
|---|---|---|
| Coordinación | Mantener el plan, realizar el seguimiento y preparar la entrega. | Pendiente de consignar. |
| Análisis | Revisar el producto original, definir requisitos y mantener la trazabilidad. | Pendiente de consignar. |
| Arquitectura y diseño | Definir la estructura de la solución, sus componentes y la interfaz. | Pendiente de consignar. |
| Desarrollo | Implementar la aplicación, integrar el proveedor y corregir los problemas detectados. | Pendiente de consignar. |
| Verificación | Planificar y ejecutar pruebas, registrar resultados y confirmar correcciones. | Pendiente de consignar. |
| Documentación y defensa | Mantener los documentos y preparar la explicación del proceso y el producto. | Pendiente de consignar. |

No se asignan nombres ni se afirma la existencia de un equipo con integrantes diferentes: la organización real se completará con la información del proyecto.

## 3. División del trabajo

La siguiente estructura de desglose del trabajo identifica los resultados necesarios. Algunas actividades se mantienen durante varias etapas, especialmente la documentación y la gestión de cambios.

```text
1. Ingeniería inversa
   1.1. Inspeccionar el código y las dependencias originales.
   1.2. Compilar, ejecutar y registrar las pruebas exploratorias.
   1.3. Documentar la arquitectura y los problemas detectados.
2. Requisitos y alcance
   2.1. Definir el alcance, las exclusiones y los supuestos.
   2.2. Elaborar y revisar la SRS y los criterios de aceptación.
3. Planificación
   3.1. Estimar actividades, identificar riesgos y recursos.
   3.2. Establecer el cronograma y actualizar el avance.
4. Análisis y diseño
   4.1. Documentar la arquitectura y el modelo de diseño.
   4.2. Diseñar la interfaz para computadoras y teléfonos.
5. Desarrollo
   5.1. Preparar la base del proyecto y las herramientas.
   5.2. Implementar las correcciones mediante el rediseño.
   5.3. Incorporar los requisitos nuevos y el proveedor meteorológico.
6. Pruebas y entrega
   6.1. Verificar requisitos, corregir fallos y conservar evidencias.
   6.2. Preparar y comprobar la versión web y su documentación.
   6.3. Consolidar la entrega y preparar la defensa presencial.
7. Gestión de cambios y documentación transversal
   7.1. Registrar decisiones y evaluar sus efectos.
   7.2. Actualizar alcance, SRS, diseño y plan cuando corresponda.
```

El desarrollo correctivo deberá atender, entre otros problemas, la falta de respuesta visible y el bloqueo asociado a la consulta de humedad. El desarrollo evolutivo comprende viento, selección de ciudad y las actualizaciones general y periódica. Las dos clases de trabajo pueden compartir componentes y pruebas, pero se documentarán por separado para explicar la relación con la consigna.

## 4. Estimación inicial y dependencias

La estimación inicial para el trabajo completo es de **36 a 54 horas de esfuerzo para una persona**. El cronograma fija las fechas del proyecto. La disponibilidad semanal y las horas dedicadas se registrarán cuando se confirmen.

| Actividad | Estimación inicial | Dependencia principal |
|---|---:|---|
| Análisis de la aplicación original | 4–6 h | Disponibilidad del código original. |
| Requisitos y alcance | 3–5 h | Análisis inicial y decisiones del proyecto. |
| Diseño de arquitectura, modelo e interfaz | 3–4 h | Alcance y SRS. |
| Preparación de la base técnica | 2–3 h | Diseño técnico. |
| Integración meteorológica | 4–6 h | Base técnica y proveedor seleccionado. |
| Construcción de la interfaz | 5–7 h | Diseño de interfaz y base técnica. |
| Actualización y manejo de fallos | 4–6 h | Interfaz y servicios de consulta. |
| Pruebas y correcciones | 4–6 h | Funcionalidades correspondientes implementadas. |
| Preparación y publicación web | 2–3 h | Versión compilable y entorno de publicación acordado. |
| Documentación final y defensa | 5–8 h | Evidencias de todas las etapas. |
| **Total de referencia** | **36–54 h** | |

La planificación, la gestión de cambios y la documentación se realizan durante todo el proyecto; la última fila contempla su consolidación para la entrega. La estimación del [plan de construcción del frontend](04-plan-construccion-frontend.md) es un desglose de parte de este trabajo: sus **25–38 horas se superponen con el total general y no deben sumarse**.

La secuencia principal es: análisis original → requisitos y alcance → diseño → preparación e implementación → pruebas → entrega y defensa. La documentación y la revisión de riesgos acompañan todo el proceso.

## 5. Recursos

| Recurso | Necesidad prevista |
|---|---|
| Equipo de desarrollo | Computadora capaz de ejecutar el entorno de desarrollo y un navegador moderno. |
| Equipo de prueba | Navegador de computadora y acceso a una pantalla de teléfono, dispositivo o emulación para comprobar la adaptación de la interfaz. |
| Herramientas | JDK para el análisis del producto original; Node.js, npm, Vue, Vite, Tailwind y herramientas de prueba para la aplicación web. Las versiones utilizadas se documentarán en el proyecto. |
| Información original | Consigna del examen, código entregado y documentación de ingeniería inversa. |
| Servicios externos | Conexión a Internet, proveedor meteorológico y alojamiento estático por seleccionar. |
| Documentación | Editor para mantener los documentos, control de versiones y medio de respaldo de los archivos del proyecto. |

Los requisitos concretos de instalación y ejecución disponibles para la base actual se describen en el [archivo de instrucciones](../README.md). La versión de producción y el sitio publicado deben verificarse cuando estén preparados.

## 6. Gestión de riesgos

Las valoraciones siguientes son **cualitativas y preliminares**. No se asignan probabilidades numéricas sin evidencia. La prioridad real debe revisarse al conocer el calendario y conforme avance el proyecto.

| ID | Riesgo | Impacto posible | Seguimiento y prevención | Respuesta prevista |
|---|---|---|---|---|
| R01 | El tiempo disponible resulta insuficiente. | Documentación, pruebas o funcionalidades quedan incompletas. | Registrar horas reales, revisar la estimación y reservar tiempo para cierre y defensa. | Replanificar y comunicar el impacto; cualquier cambio de alcance deberá documentarse. |
| R02 | Falla la conexión o el proveedor meteorológico. | No se pueden obtener datos nuevos o completar una prueba real. | Probar errores con respuestas controladas y verificar periódicamente el servicio. | Mostrar el error, ofrecer reintento y utilizar datos anteriores identificados cuando existan. |
| R03 | Las condiciones o límites del proveedor no permiten el uso previsto. | Puede ser necesario cambiar el servicio o contratar un plan. | Revisar límites, licencia y atribución antes de publicar. | Evaluar un proveedor o plan adecuado y registrar el cambio. |
| R04 | Aparecen dificultades con Vue, las herramientas o la integración. | Retrasos o errores en la implementación. | Comprobar la base y realizar integraciones y pruebas pequeñas durante el desarrollo. | Ajustar la estimación y resolver el problema antes de continuar con funcionalidades dependientes. |
| R05 | Se pierden archivos o documentación. | Se retrasa o impide la entrega. | Mantener control de versiones y realizar respaldos accesibles. | Recuperar la última versión disponible y documentar lo que deba reconstruirse. |
| R06 | Se solicitan cambios de alcance, por ejemplo acceso restringido o instalación. | Aumentan el esfuerzo y las pruebas necesarias. | Registrar la solicitud y comparar su efecto con el alcance y el calendario. | Acordar una modificación documentada del alcance y del plan antes de incorporarla. |
| R07 | Se considera corregido un defecto sin evidencia suficiente. | El producto final puede incumplir la consigna. | Relacionar cada problema con requisitos, cambios y pruebas. | Reproducir el caso mediante pruebas controladas, corregir y registrar el resultado. |

## 7. Cronograma y seguimiento

### 7.1. Calendarización

El proyecto comenzó el **20 de noviembre de 2026**. La entrega académica está confirmada para el **5 de diciembre de 2026**. La consigna ubica la defensa en la mesa de examen de diciembre y su fecha exacta sigue pendiente.

| Inicio | Fin | Actividad o hito | Estado y evidencia |
|---|---|---|---|
| 20/11/2026 | 20/11/2026 | Inicio del proyecto. | Fecha confirmada. |
| 20/11/2026 | 28/11/2026 | Período de trabajo previo al primer corte documentado. Incluye ingeniería inversa, requisitos, diseño, construcción y verificación del frontend. | El 28/11 se registraron los informes y las verificaciones de C1 a C7. Los registros dan la fecha del corte. [Seguimiento del frontend](04-plan-construccion-frontend.md#5-seguimiento-y-próximo-entregable). |
| 28/11/2026 | 28/11/2026 | Preparación local inicial de C8 y verificación del rediseño claro y oscuro. | Quedaron los paquetes de la compilación inicial y las pruebas de la interfaz rediseñada. [Guía de entrega](09-entrega-frontend.md) · [Implementación del rediseño](05-implementacion-interfaz.md#tema-e-ilustración). |
| 03/12/2026 | 04/12/2026 | Consolidar la documentación final. | Previsto. Actualizar diseño y requisitos con el rediseño. Incorporar las pruebas y capturas recientes. |
| 04/12/2026 | 04/12/2026 | Preparar y verificar el paquete final con la versión rediseñada. | Previsto. Compilar, regenerar ambos ZIP y sus huellas, y comprobar la aplicación desde el paquete extraído. |
| 04/12/2026 | 05/12/2026 | Publicar y verificar la URL HTTPS. | Condicionado a la confirmación del alojamiento. [Procedimiento de publicación](09-entrega-frontend.md#publicación-y-comprobación-de-la-url). |
| 05/12/2026 | 05/12/2026 | Entrega académica. | Fecha confirmada. Está prevista la revisión de archivos y evidencias antes de la entrega. |
| Diciembre de 2026 | Por confirmar | Defensa presencial. | Preparar la demostración y la exposición a partir de la entrega y del informe de aceptación. |

El cronograma reúne las fechas confirmadas, el corte registrado y las fechas previstas para el cierre. Quedan por confirmar la disponibilidad diaria y las horas reales de cada actividad.

### 7.2. Estado de los entregables

La tabla distingue el cierre de una **actividad concreta** de la terminación del proyecto. En las actividades con avance del 100 %, el porcentaje se refiere únicamente al resultado descrito en esa fila; no acredita que otros entregables o pruebas estén terminados. Las actividades en revisión o ejecución sin medición de esfuerzo figuran como «No cuantificado». Los porcentajes no se promedian como avance global porque las actividades tienen esfuerzos diferentes.

| Actividad y criterio de cierre | Estado al 03/12/2026 | Avance | Evidencia o siguiente paso |
|---|---|---:|---|
| Diagnóstico inicial del sistema original documentado. | Completado como análisis inicial. | 100 % | [Informe de ingeniería inversa](../analisis-myweather/informe-ingenieria-inversa.md); la prueba no determinó la disponibilidad global del proveedor original. |
| Borrador inicial del alcance y la SRS preparado. | Completado como borrador; sujeto a revisión. | 100 % | [Alcance](02-alcance.md) y [SRS](02-especificacion-requisitos-srs.md). El porcentaje no equivale a validación definitiva. |
| Adecuación y revisión de los documentos de requisitos para la entrega. | En revisión. | No cuantificado. | Verificar estructura, redacción, consistencia y datos formales que falten. |
| Arquitectura, modelo e interfaz documentados. | Diseño inicial completado. | 100 % | [Arquitectura](03-arquitectura.md), [modelo de diseño](03-modelo-diseno.md) y [diseño de interfaz](03-diseno-interfaz.md). |
| Base de Vue, Vite y Tailwind preparada. | Completada según el plan de construcción. | 100 % | El [plan del frontend](04-plan-construccion-frontend.md) registra C2 completada y pruebas de la base. No equivale a una aplicación meteorológica terminada. |
| Interfaz, integración y actualización manual implementadas y verificadas. | C3–C5 completadas. | 100 % | [Interfaz](05-implementacion-interfaz.md), [integración](06-integracion-open-meteo.md) y [consultas manuales](07-consultas-manuales.md). |
| Actualización automática y recuperación de datos tras recargar. | C6 completada. | 100 % | Temporizador y almacenamiento verificados con reloj controlado y pruebas en Edge. [Implementación y evidencias](08-actualizacion-y-recuperacion.md). |
| Pruebas de aceptación del frontend ejecutadas. | C7 completada. | 100 % | CA-01 a CA-13 verificados. La revisión móvil se hizo por emulación. [Informe y evidencias](07-resultados-pruebas-frontend.md). |
| Rediseño de la interfaz con temas claro y oscuro. | Implementado y verificado localmente. | 100 % | [Tema e ilustración](05-implementacion-interfaz.md#tema-e-ilustración). |
| Paquetes de código y sitio listos para entregar. | Paquetes iniciales disponibles. Paquetes finales por regenerar. | No cuantificado. | Incorporar la compilación y la documentación del rediseño. [Guía de entrega](09-entrega-frontend.md). |
| Aplicación publicada y verificada. | Pendiente. | 0 % | Acordar el alojamiento y comprobar la URL pública. |
| Presentación y defensa académica. | Pendiente. | 0 % | Preparar la demostración y la exposición a partir del informe de aceptación. |
| Calendarización y cronograma registrados. | Completados para el período de entrega. | 100 % | Inicio el 20/11 y entrega el 05/12. Consultar la sección 7.1. |
| Horas reales registradas. | Pendiente de consignar. | 0 % | Registrar el esfuerzo efectivamente dedicado. |

El estado detallado de cada etapa de construcción se mantendrá en el [plan del frontend](04-plan-construccion-frontend.md). La tabla general se actualizará después de cada etapa con la fecha de corte, las evidencias y los porcentajes que puedan sustentarse. La falta de horas registradas impide calcular un porcentaje de esfuerzo consumido.

## 8. Gestión de cambios y documentación

Ante un cambio de requisito o de alcance se registrarán la descripción, su origen, la fecha y los documentos afectados. Se evaluarán sus efectos sobre el diseño, el trabajo pendiente, las pruebas y la estimación. Una vez adoptada la decisión, se actualizarán el alcance, la SRS, el plan y los demás documentos que correspondan. Los cambios se distinguirán de los requisitos iniciales para poder explicarlos en la defensa.

Los documentos y el código se mantendrán bajo control de versiones. Las pruebas registrarán el entorno, la fecha, el resultado y la evidencia disponible. La documentación de cierre reunirá el análisis original, los entregables de requisitos y diseño, el código final, los resultados de las pruebas, el plan actualizado y las instrucciones de ejecución.

## 9. Entrega y defensa

La entrega debe reunir la documentación y la aplicación conforme a la consigna. La defensa presencial deberá explicar el problema inicial, el proceso de ingeniería inversa, las decisiones de requisitos y arquitectura, los cambios implementados y la evidencia de sus pruebas. La preparación de esta presentación permanece pendiente hasta contar con el producto y los resultados finales.

## 10. Referencias y registro de versiones

- Consigna académica `proyecto-examen-final.pdf`.
- Ejemplo académico de organización `G3 - Documento de Plan de Proyecto.pdf`, utilizado como referencia de estructura.
- [Documento de alcance](02-alcance.md), [SRS](02-especificacion-requisitos-srs.md) y [plan de construcción del frontend](04-plan-construccion-frontend.md).
- [Informe de ingeniería inversa](../analisis-myweather/informe-ingenieria-inversa.md) y documentación de diseño en este proyecto.

| Versión | Fecha de referencia | Descripción |
|---|---|---|
| 0.1 | 28/11/2026 | Plan general inicial; roles, cronograma y tiempos reales pendientes de completar. |
| 0.2 | 28/11/2026 | Seguimiento de C3–C5 con enlaces a implementación y resultados. |
| 0.3 | 28/11/2026 | Seguimiento de C6 con resultados de actualización automática y recuperación. |
| 0.4 | 28/11/2026 | Seguimiento de C7 con resultados de los escenarios de aceptación. |
| 0.5 | 28/11/2026 | Paquetes de entrega de C8 y registro de publicación pendiente. |
| 0.6 | 03/12/2026 | Fechas confirmadas de inicio y entrega, cronograma de cierre y estado actualizado del empaquetado. |
