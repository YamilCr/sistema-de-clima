# MyWeather: documento de alcance

**Institución:** Universidad Nacional de la Patagonia San Juan Bosco — Facultad de Ingeniería  
**Asignatura:** Ingeniería de Software  
**Proyecto:** reingeniería de MyWeather  
**Etapa:** ingeniería de requisitos y planificación  
**Estado:** borrador de trabajo; decisiones de acceso, dispositivos y controles confirmadas  
**Versión:** 0.4 — 3 de diciembre de 2026  
**Responsable:** pendiente de consignar para la presentación final.

## 1. Propósito del proyecto

Realizar un proceso de ingeniería inversa e ingeniería directa sobre MyWeather para obtener una aplicación web de consulta meteorológica que sea más fácil de mantener, informe al usuario sobre el estado de sus consultas y pueda utilizarse desde computadoras y teléfonos. El proceso incluirá la documentación de las decisiones, la planificación, las pruebas y la gestión de los cambios.

Este documento establece los límites del producto y del trabajo de reingeniería. Está dirigido a quienes desarrollen, evalúen o utilicen como referencia el proyecto. La [especificación de requisitos](02-especificacion-requisitos-srs.md) detalla el comportamiento esperado y el [plan general](01-plan-general-proyecto.md) organiza las actividades y su seguimiento.

## 2. Situación inicial

MyWeather es una aplicación de escritorio Java Swing que consulta temperatura y humedad para Comodoro Rivadavia mediante un servicio externo. El análisis de la copia original identificó dos botones, uno por variable; el código combina interfaz, comunicación y procesamiento de datos en una misma clase.

Durante la prueba exploratoria, la aplicación compiló y abrió su ventana. Las consultas no obtuvieron datos: la consola informó un error de resolución del servidor configurado, sin que la interfaz mostrara un mensaje de error. No se determinó si la causa fue el proveedor o la red del entorno. La lectura del código identifica que la consulta de humedad puede bloquear la interfaz mientras espera la respuesta; no se reprodujo un bloqueo prolongado en la prueba.

El detalle y las evidencias se encuentran en el [informe de ingeniería inversa](../analisis-myweather/informe-ingenieria-inversa.md).

## 3. Objetivos

1. Conservar la consulta de temperatura y humedad e incorporar viento y selección de ciudad.
2. Ofrecer una interfaz comprensible y adaptable a dispositivos con distintos tamaños de pantalla.
3. Evitar que una consulta en espera impida utilizar la interfaz y comunicar los estados de carga y error.
4. Mejorar la mantenibilidad separando presentación, coordinación y acceso a los datos meteorológicos.
5. Considerar la disponibilidad mediante manejo de fallos y presentación identificada del último resultado guardado, cuando exista.
6. Registrar y defender el proceso de reingeniería y las decisiones adoptadas.

## 4. Alcance del producto

La solución prevista es una aplicación web de una sola página, con código ejecutado en el navegador y comunicación directa con un proveedor meteorológico externo. La implementación de referencia utilizará Vue, Vite, Tailwind CSS y Open-Meteo, según las decisiones iniciales del proyecto.

El producto incluirá:

- Selección de Comodoro Rivadavia como ciudad inicial y búsqueda de otras ciudades. Cuando haya coincidencias, el usuario podrá elegir la ubicación deseada.
- Visualización de temperatura, humedad y velocidad del viento, con sus unidades y la identificación de la ciudad.
- **Cuatro controles de actualización en total:** cada uno de los tres controles individuales actualiza solo su variable —temperatura, humedad o viento— y el control **Actualizar todo** actualiza las tres. La SRS precisa sus efectos y la fecha de cada valor.
- Actualización automática solicitada cada cinco minutos mientras la aplicación está abierta. El navegador puede retrasar la ejecución en segundo plano; al volver a la aplicación se verificará si corresponde actualizar.
- Información visible durante la carga y ante un fallo, con posibilidad de reintentar.
- Conservación local del último resultado disponible para una ciudad. Si se muestra tras un fallo, deberá identificarse como potencialmente desactualizado y acompañarse de su fecha u hora de consulta.
- Interfaz adaptable a computadora y teléfono, con la atribución correspondiente al proveedor de datos.
- Código fuente, instrucciones de ejecución, pruebas y versión web preparada para su publicación.

La precisión, cobertura y disponibilidad de los datos meteorológicos dependen del proveedor y de la conectividad. El almacenamiento local aporta un resultado previo cuando existe y está disponible; no asegura datos actuales ni acceso sin conexión en la primera visita.

## 5. Alcance del proceso y entregables

1. Informe de ingeniería inversa y diagnóstico de la aplicación original.
2. Este documento de alcance y una especificación de requisitos de software (SRS).
3. Estimación y plan de proyecto con el inicio, el plazo de entrega, los hitos registrados y el calendario de cierre. [Plan de proyecto](01-plan-general-proyecto.md#71-calendarización).
4. Diseño de arquitectura, modelo de diseño y diseño de interfaz.
5. Código fuente de la nueva solución, aplicación web funcionando y documentación de ejecución.
6. Evidencias de pruebas, correcciones y trazabilidad entre problemas, requisitos y cambios.
7. Documento de alcance y plan actualizados, junto con los materiales para la presentación y defensa.

El proceso debe distinguir lo efectivamente implementado y verificado de lo planificado. La reimplementación web no demuestra por sí sola que los defectos originales hayan sido corregidos: esa conclusión requiere pruebas y comparación documentada.

## 6. Exclusiones y límites de la versión prevista

- Gestión propia de cuentas, registro, contraseñas y autenticación.
- Alta, baja, facturación o administración de las suscripciones a la red del cliente.
- Backend propio o base de datos central administrados como parte de esta versión.
- Notificaciones por correo, SMS o mensajes automáticos.
- Funcionamiento de las actualizaciones con la aplicación cerrada.
- Aplicaciones móviles nativas para Android o iOS.
- Garantía de disponibilidad o de actualización de los datos del proveedor externo.

El uso desde el navegador en pantallas de distintos tamaños es suficiente para la versión prevista. La descarga o instalación como aplicación, por ejemplo mediante una PWA, queda como posible mejora futura y no es un requisito de esta entrega. Su incorporación requeriría una decisión posterior y gestión de cambios.

## 7. Supuestos y restricciones

| ID | Supuesto o restricción | Estado |
|---|---|---|
| S01 | La aplicación será pública. La gestión de suscripciones a la red del cliente queda fuera del alcance de este producto. | Decisión confirmada por el usuario. Un sitio público puede ser consultado también por personas no suscriptas. |
| S02 | Es suficiente una aplicación web adaptable a distintas pantallas; la descarga o instalación queda como posible mejora futura. | Decisión confirmada por el usuario. |
| S03 | Se requiere conectividad para consultar datos meteorológicos actuales. | Restricción técnica. |
| S04 | Open-Meteo se propone para el proyecto académico; deben verificarse sus condiciones de uso no comercial, límites y atribución en el momento de la implementación y publicación. | Dependencia externa. |
| S05 | La actualización automática depende de que la aplicación siga abierta y de la programación del navegador. | Restricción técnica. |
| S06 | El proyecto comenzó el 20 de noviembre de 2026 y la entrega está fijada para el 5 de diciembre de 2026. | Fechas confirmadas. Horas disponibles por consignar en el plan. |

## 8. Riesgos principales

| Riesgo | Impacto | Tratamiento previsto |
|---|---|---|
| El proveedor externo o la conexión fallan. | No se pueden consultar datos nuevos. | Mostrar el error, permitir reintentar y ofrecer el último resultado local de la ciudad si existe y está identificado como anterior. |
| El proveedor cambia su servicio, límites o condiciones. | La integración puede dejar de funcionar o el uso dejar de ser adecuado. | Aislar la integración mediante un adaptador y revisar las condiciones antes de publicar. |
| En el futuro se solicita acceso restringido. | Se necesitarían identidad, autorización y posiblemente almacenamiento adicional. | Evaluar su impacto y registrar el cambio de alcance antes de incorporarlo. |
| En el futuro se solicita una aplicación instalable. | Serían necesarios diseño y pruebas adicionales. | Evaluar una PWA u otra alternativa y registrar el cambio de alcance. |
| Queda poco tiempo para documentación y defensa. | La entrega puede resultar incompleta aunque la aplicación funcione. | Planificar y actualizar los documentos durante el desarrollo; reservar tiempo para pruebas y defensa. |

## 9. Criterios de aceptación generales

La solución se considerará preparada para revisión cuando, en las condiciones de prueba acordadas:

1. Permita seleccionar Comodoro Rivadavia y buscar otra ciudad; muestre temperatura, humedad y viento con unidades.
2. Presente los tres controles individuales y el control **Actualizar todo**, y cumpla los comportamientos definidos en la SRS.
3. Inicie una consulta automática cada cinco minutos mientras está abierta, sujeta a las limitaciones del navegador, y compruebe si hay que actualizar al regresar desde segundo plano.
4. Ante una consulta lenta o fallida, mantenga la interfaz utilizable y muestre el estado o el error, con opción de reintento. Cualquier resultado anterior mostrado pertenecerá a la misma ciudad y estará identificado con su fecha u hora de consulta.
5. La vista principal sea utilizable en una computadora y en un teléfono en los tamaños de pantalla seleccionados para las pruebas.
6. Existan código fuente, instrucciones de ejecución, evidencias de prueba y una versión web accesible en el entorno de entrega acordado.
7. Estén disponibles los documentos y la trazabilidad exigidos por la consigna, con el plan y el alcance actualizados.

Estos criterios son generales; los casos concretos y sus datos de prueba se detallarán en la SRS y en el plan de pruebas. No se ha establecido aún un porcentaje de disponibilidad comprometido.

## 10. Referencias

- Consigna académica `proyecto-examen-final.pdf`, páginas 1–3.
- Código entregado `MyWeather.zip` y [diagnóstico de la aplicación original](../analisis-myweather/informe-ingenieria-inversa.md).
- Decisiones de alcance y arquitectura acordadas durante el análisis del proyecto.

## 11. Registro de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 0.1 | 28/11/2026 | Borrador inicial de alcance. |
| 0.2 | 28/11/2026 | Se registran las decisiones del usuario: acceso público, uso en pantallas adaptables e instalación futura opcional; se confirma el comportamiento de los cuatro controles. |
| 0.3 | 28/11/2026 | Se incorporan los datos institucionales disponibles, el propósito del documento y las referencias a la SRS y al plan general. |
| 0.4 | 03/12/2026 | Se registran las fechas de inicio y entrega confirmadas en el plan general. |
