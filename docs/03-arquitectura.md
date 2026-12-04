# MyWeather — diseño de arquitectura

**Proyecto:** reingeniería de MyWeather  
**Etapa:** 3 — Análisis y diseño  
**Versión:** 0.2 — arquitectura del frontend  
**Fecha:** 28 de noviembre de 2026  
**Estado:** frontend implementado y validado localmente. Alojamiento pendiente.

## 1. Propósito y alcance

Definir la solución técnica para la aplicación web meteorológica descrita en el [alcance](02-alcance.md) y la [SRS](02-especificacion-requisitos-srs.md). Este documento complementa el [modelo de diseño](03-modelo-diseno.md) y el [diseño de interfaz](03-diseno-interfaz.md).

La arquitectura busca mejorar la mantenibilidad mediante la separación de responsabilidades y gestionar los fallos de consulta sin bloquear la interfaz. Las medidas de disponibilidad descritas son decisiones de diseño, no una garantía ni un resultado de pruebas.

## 2. Contexto y decisiones

| Decisión | Elección y justificación |
|---|---|
| Producto | Aplicación web de una página (SPA) ejecutada en el navegador. El contenido se adapta a computadoras y teléfonos. |
| Tecnologías | Vue 3 con JavaScript para componentes y estado reactivo, Vite para desarrollo y compilación y Tailwind CSS para estilos. |
| Distribución | Compilación estática en `frontend/dist/`, con recursos referenciados mediante rutas relativas para servirla en la raíz o en una subcarpeta. El navegador descarga y ejecuta la aplicación. [Guía de entrega](09-entrega-frontend.md). |
| Información meteorológica | Open-Meteo como proveedor inicial, consultado directamente mediante HTTPS desde el navegador. |
| Organización | Presentación, coordinación y acceso a servicios y almacenamiento separados en módulos; no se desarrolla un servidor propio para este alcance. |
| Persistencia | Almacenamiento local asociado al origen del sitio en cada navegador para los últimos valores válidos; no hay base de datos central propia ni sincronización entre dispositivos. |
| Usuarios | Acceso público; autenticación, administración de suscripciones y funcionamiento con la página cerrada fuera del alcance actual. |
| Patrón | Adapter para convertir la respuesta específica del proveedor al modelo de la aplicación. |

La elección responde al alcance académico actual. El diseño puede necesitar cambios si en el futuro se requiere acceso restringido, datos compartidos entre usuarios, procesamiento programado con la página cerrada o protección de una clave secreta.

## 3. Vista de contexto y despliegue

```mermaid
flowchart LR
    U["Persona usuaria"] --> B["Navegador web"]
    H["Alojamiento estático"] -->|"HTML, CSS y JavaScript"| B
    B -->|"Consulta HTTPS"| G["Open-Meteo: geocodificación"]
    B -->|"Consulta HTTPS"| W["Open-Meteo: clima"]
    B <--> L["Almacenamiento local del navegador"]
```

La API meteorológica es un servicio externo, no parte del frontend ni un backend implementado en el proyecto. El alojamiento, la red y el proveedor son dependencias separadas. La recuperación de un dato previo se aplica cuando la aplicación puede ejecutarse y existe un resultado local; no se asegura que la página cargue sin red en la primera visita.

## 4. Vista lógica

```mermaid
flowchart TB
    subgraph Navegador["Aplicación Vue en el navegador"]
        UI["Presentación: App y componentes"]
        APP["Coordinación: useWeather"]
        GEO["Servicio de ciudades"]
        ADP["Adaptador meteorológico"]
        STORE["Almacenamiento local"]
        UI -->|"acciones y datos"| APP
        APP --> GEO
        APP --> ADP
        APP --> STORE
    end
    GEO -->|"HTTPS y JSON"| GE["API de geocodificación"]
    ADP -->|"HTTPS y JSON"| WE["API meteorológica"]
    STORE --> LS["localStorage"]
```

| Responsabilidad | Función | Límites |
|---|---|---|
| Presentación | Muestra ciudad, valores, controles, fecha, carga y mensajes; emite acciones del usuario. | No interpreta directamente el formato JSON del proveedor ni guarda claves. |
| Coordinación | Gestiona la ciudad activa, el estado de cada variable, las acciones, temporizadores, solicitudes en curso y recuperación. | Consume contratos propios y no mezcla la estructura externa con componentes. |
| Servicio de ciudades | Solicita coincidencias y transforma los datos necesarios para mostrar y seleccionar una ubicación. | No modifica por sí mismo la ciudad activa. |
| Adaptador meteorológico | Consulta y valida los datos de Open-Meteo, y los convierte al contrato interno. | No decide qué valores actualizar en pantalla; esa decisión corresponde a la coordinación. |
| Almacenamiento | Lee y guarda los últimos valores válidos por ciudad y variable, con sus fechas, y controla los errores de acceso o los datos inválidos. | Está asociado al origen del sitio en cada navegador, puede borrarse o fallar y no sirve como fuente compartida. |

## 5. Organización prevista del proyecto

```text
frontend/
├── public/
├── src/
│   ├── App.vue
│   ├── main.js
│   ├── components/
│   │   ├── CitySearch.vue
│   │   ├── WeatherCard.vue
│   │   ├── UpdateControls.vue
│   │   └── StatusMessage.vue
│   ├── composables/useWeather.js
│   ├── services/geocodingService.js
│   ├── adapters/openMeteoAdapter.js
│   ├── storage/weatherStorage.js
│   ├── config/weatherConfig.js
│   └── assets/main.css
├── tests/
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

La aplicación se construirá en `frontend/`. El informe de la aplicación original y la documentación del proyecto permanecen en `analisis-myweather/` y `docs/`, respectivamente. [Plan de construcción](04-plan-construccion-frontend.md).

## 6. Flujo principal y consistencia

1. Al abrir, la coordinación selecciona Comodoro Rivadavia y solicita una actualización general.
2. Para una búsqueda válida, el servicio devuelve ciudades distinguibles mediante región y país cuando existan. La selección entrega una identidad estable y coordenadas.
3. La coordinación solicita temperatura, humedad y viento al adaptador, que devuelve el modelo interno con valores, unidades y fecha del dato cuando esté disponible.
4. El botón individual aplica solamente la variable solicitada y su fecha; «Actualizar todo» aplica las tres. El proveedor puede devolver todas en una misma respuesta.
5. Los resultados válidos se guardan por ciudad y variable. Un valor cero es válido; un campo ausente o inválido no reemplaza un resultado válido por cero.
6. El temporizador empieza al inicio de la última acción general manual o automática; si se incorpora a una solicitud individual ya en curso, cuenta desde esa incorporación. Una repetición de la acción general pendiente comparte el resultado sin reiniciar el intervalo; la actualización individual tampoco lo reinicia. Al volver a primer plano se comprueba si el intervalo venció.

La coordinación agrupa intenciones de actualización compatibles para evitar solicitudes simultáneas duplicadas sin perder la acción del usuario. Al cambiar de ciudad, cancela lo posible e invalida la aplicación de cualquier respuesta de la selección anterior, incluida su escritura en el estado o almacenamiento de la selección actual. Los detalles de secuenciación se especifican en el modelo de diseño.

## 7. Dependencias externas y datos

- **Búsqueda:** [API de geocodificación](https://open-meteo.com/en/docs/geocoding-api). La búsqueda de un nombre puede devolver varias coincidencias o ninguna; algunos campos regionales son opcionales. Los datos de ubicación se basan en GeoNames.
- **Clima:** [API meteorológica](https://open-meteo.com/en/docs). Se solicitan `temperature_2m`, `relative_humidity_2m` y `wind_speed_10m` como valores actuales, con las unidades acordadas en la SRS.
- **Tiempo:** almacenar por separado el momento en que la aplicación obtuvo la respuesta y el instante de validez indicado por el proveedor. La documentación del proveedor describe las condiciones actuales como datos de modelos de intervalos de 15 minutos; una consulta cada cinco minutos no garantiza valores nuevos ni una medición directa en tiempo real.
- **Atribución y condiciones:** la [licencia de Open-Meteo](https://open-meteo.com/en/licence) exige crédito y un enlace al proveedor junto a los datos, además de las condiciones de CC BY 4.0; la [geocodificación](https://open-meteo.com/en/docs/geocoding-api) atribuye sus ubicaciones a GeoNames. Se incluirán los enlaces y créditos correspondientes y se verificará el texto exigido antes de publicar. Sus [condiciones de uso](https://open-meteo.com/en/terms) limitan el acceso gratuito a usos no comerciales y establecen límites de llamadas. El uso académico propuesto se evaluará por separado de un eventual uso real por el cliente y su red de suscriptores; si ese uso es comercial o no cumple las condiciones, se debe elegir el plan o proveedor adecuado.

## 8. Atributos de calidad y decisiones

| Atributo | Decisión | Comprobación prevista |
|---|---|---|
| Mantenibilidad | Componentes, coordinación, adaptador y almacenamiento con responsabilidades separadas. | Revisar dependencias y probar la conversión con respuestas de ejemplo sin acceder a la red. |
| Capacidad de respuesta | Consultas asíncronas, estado de carga y tiempo máximo configurable; la meta inicial es 10 segundos. | Simular una solicitud pendiente y comprobar que el buscador sigue disponible y aparece el error al vencer el límite. |
| Disponibilidad percibida | Mensajes de error, reintento y último valor local por ciudad/variable, con fecha y aviso de desactualización. | Simular proveedor indisponible con y sin datos previos y almacenamiento bloqueado. |
| Consistencia | Aislamiento por ciudad/variable, control de respuestas fuera de orden, cero válido y ausencia explícita. | Simular cambio rápido de ciudad, fallos parciales y respuestas incompletas. |
| Adaptabilidad y accesibilidad básica | Vista adaptable, controles con etiquetas y foco visible. | Revisar a 360 y 1920 píxeles y recorrer la interfaz con teclado. |

La disponibilidad final depende del alojamiento, el proveedor y la conexión. Los datos de la API son externos y su servicio gratuito no ofrece una garantía de continuidad. No se declara un porcentaje de disponibilidad hasta que exista una meta acordada y datos para medirlo.

## 9. Correspondencia con el sistema anterior

| Hallazgo del informe inicial | Respuesta prevista |
|---|---|
| H01: humedad consulta la red en el hilo de eventos Swing y puede congelar la ventana. | Solicitud asíncrona del navegador y estado de carga, con tiempo de espera. La solución se validará bajo una respuesta simulada lenta. |
| H02: temperatura modifica una etiqueta Swing desde un hilo de trabajo. | Los componentes reaccionan al estado de Vue; los resultados se aplican mediante la coordinación. |
| H03: errores no visibles en la interfaz. | Mensaje de error, reintento y datos previos identificados cuando existan. |
| H04–H05: clase con varias responsabilidades, lógica duplicada y ciudad fija. | Módulos separados, adaptador y búsqueda de ubicación. |
| H06–H07: diseño de escritorio con posiciones fijas y servicio externo rígido. | Interfaz adaptable y configuración aislada del proveedor. |

No se ha comprobado todavía la corrección de los defectos en la nueva solución: para ello serán necesarias implementación y pruebas.

## 10. Validación y decisiones pendientes

El informe de C7 registra la ejecución de CA-01 a CA-13, la consulta real al proveedor, las atribuciones visibles y las versiones de los navegadores probados. La compilación se verificó localmente en C8. Queda por comprobar el comportamiento desde el alojamiento público. [Resultados de aceptación](07-resultados-pruebas-frontend.md) · [Guía de entrega](09-entrega-frontend.md).

La aplicación usa un tiempo de espera configurable de 10 segundos. Las versiones de las dependencias quedan registradas en `frontend/package-lock.json`. Las fechas de inicio y entrega se registran en el [cronograma del proyecto](01-plan-general-proyecto.md#71-calendarización).
