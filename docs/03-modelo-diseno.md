# MyWeather — modelo de diseño

**Proyecto:** reingeniería de MyWeather  
**Etapa:** 3 — Diseño  
**Versión:** 0.2  
**Estado:** diseño propuesto; pendiente de implementación y validación mediante pruebas.

## 1. Propósito

Este documento describe los componentes, sus responsabilidades, los datos que intercambian y los flujos previstos para construir la aplicación web. Complementa el [alcance](02-alcance.md), la [especificación de requisitos](02-especificacion-requisitos-srs.md) y el [plan de construcción del frontend](04-plan-construccion-frontend.md). Los nombres de archivos y contratos son una propuesta de diseño, no una descripción de código ya existente.

## 2. Descomposición

```mermaid
flowchart TD
    APP["App.vue"] --> SEARCH["CitySearch.vue"]
    APP --> CARD["WeatherCard.vue × 3"]
    APP --> CONTROLS["UpdateControls.vue"]
    APP --> STATUS["StatusMessage.vue"]
    APP --> UC["useWeather.js"]
    UC --> GEO["geocodingService.js"]
    UC --> ADAPTER["openMeteoAdapter.js"]
    UC --> STORE["weatherStorage.js"]
    UC --> CONFIG["weatherConfig.js"]
    GEO --> API1["API de geocodificación"]
    ADAPTER --> API2["API meteorológica"]
    STORE --> LOCAL["localStorage del navegador"]
```

| Elemento | Responsabilidad | Límites |
|---|---|---|
| `App.vue` | Componer la pantalla, conectar eventos de los componentes con `useWeather` y pasarles el estado necesario. | No interpreta la respuesta del proveedor ni implementa solicitudes de red. |
| `CitySearch.vue` | Capturar el texto de búsqueda, presentar las coincidencias y el estado asociado, y emitir los eventos de búsqueda y selección. | No decide la ciudad activa ni consulta directamente la API. |
| `WeatherCard.vue` | Presentar el nombre, valor, unidad, fecha y estado de una variable; emitir su acción individual. Se reutiliza tres veces. | No altera las otras variables. |
| `UpdateControls.vue` | Presentar el botón «Actualizar todo» y su estado; emitir el pedido de actualización general. | No programa intervalos ni llama a la API. |
| `StatusMessage.vue` | Presentar mensajes accesibles de carga, error o dato anterior y una acción de reintento cuando corresponda. | No determina qué servicio debe reintentarse. |
| `useWeather.js` | Coordinar ciudad activa, búsquedas, datos, estados, solicitudes, persistencia y temporizador. Resolver qué variables aplicar para cada acción. | Consume contratos propios; no contiene nombres del formato JSON del proveedor. |
| `geocodingService.js` | Buscar ciudades mediante HTTPS y convertir coincidencias al contrato `Ciudad`. | No modifica la ciudad seleccionada ni la interfaz. |
| `openMeteoAdapter.js` | Consultar el servicio meteorológico y transformar su respuesta al contrato propio de tres variables. | No decide qué variables se muestran ni escribe directamente en almacenamiento. |
| `weatherStorage.js` | Leer y guardar resultados válidos por ciudad y variable; manejar datos inválidos o falta de acceso a `localStorage`. | No solicita clima ni proporciona almacenamiento compartido entre dispositivos. |
| `weatherConfig.js` | Centralizar ciudad inicial, intervalo y tiempo máximo de espera configurables. | No ejecuta acciones ni guarda secretos. |

La composición es lógica: los nombres finales de archivos pueden ajustarse sin alterar estas responsabilidades. No se requiere una biblioteca de estado global para esta única pantalla.

## 3. Modelo de datos

Los contratos se describen con tipos conceptuales; la implementación acordada es JavaScript. Las unidades indicadas corresponden a la presentación prevista.

### 3.1. Ciudad

```text
Ciudad = {
  id: string,                // identidad estable del resultado geográfico
  nombre: string,
  region: string | null,
  pais: string | null,
  latitud: number,
  longitud: number,
  zonaHoraria: string | null // si el proveedor la devuelve
}
```

El servicio de geocodificación convierte el identificador del proveedor en una cadena con el formato `geonames:<id>`. Así distingue ciudades homónimas y reutiliza sus lecturas al seleccionarlas de nuevo. La región, el país y la zona horaria son opcionales. Cada coincidencia incluida debe tener identidad, nombre y coordenadas válidas.

`weatherConfig.js` arranca con Comodoro Rivadavia, Chubut, Argentina, usando `geonames:3860443`, latitud `-45.86256`, longitud `-67.49400` y zona horaria `America/Argentina/Catamarca`. La configuración permite iniciar la consulta meteorológica sin una búsqueda previa. En la etapa C4 se confirmará que el buscador de Open-Meteo devuelve el mismo identificador para la ciudad. [Ficha de Comodoro Rivadavia en GeoNames](https://www.geonames.org/3860443/).

### 3.2. Variables y lectura

```text
Variable = 'temperatura' | 'humedad' | 'viento'
Lectura = {
  ciudadId: string,
  variable: Variable,
  valor: number,
  unidad: '°C' | '%' | 'km/h',
  obtenidaEn: string,        // instante UTC ISO 8601 de recepción
  fechaDato: string | null    // instante UTC ISO 8601 del proveedor, si existe
}
```

Una lectura válida tiene un número finito; **cero es un valor válido**. Una variable ausente o inválida se representa como `null` en el resultado de consulta y nunca se convierte en cero ni se guarda como lectura exitosa. La fecha de obtención refleja cuándo se recibió la respuesta; `fechaDato` identifica el instante asociado al dato meteorológico entregado por el proveedor, no necesariamente una medición física. Se pueden presentar en la hora local elegida para la vista sin mezclar ambas fechas.

El adaptador devuelve un conjunto normalizado:

```text
ResultadoClima = {
  ciudadId: string,
  lecturas: {
    temperatura: Lectura | null,
    humedad: Lectura | null,
    viento: Lectura | null
  }
}
```

Al guardar se mantiene la última lectura válida **por ciudad y variable**. La operación individual actualiza solo la lectura solicitada y su fecha; las otras no cambian, aunque la respuesta incluya valores para ellas. Por eso, después de consultas individuales las tres lecturas pueden tener fechas distintas.

### 3.3. Estado de la pantalla

`useWeather` mantiene ciudad activa, texto y resultados de búsqueda, estado de búsqueda, lecturas de la ciudad activa y estado de consulta. Los estados de búsqueda y los de clima son independientes para que el usuario pueda buscar mientras una consulta meteorológica está pendiente.

Cada variable dispone de un valor opcional y un estado de presentación, independiente de la existencia de ese valor: `inicial`, `cargando`, `disponible`, `no_disponible` o `error`. Un dato anterior se marca explícitamente como potencialmente desactualizado y conserva su fecha. Una consulta general puede terminar con algunas variables disponibles y otras ausentes: se conserva el último valor válido de cada variable fallida si existe y se marca como anterior; si no existe, se muestra como no disponible. La interfaz muestra el error correspondiente sin inventar datos.

## 4. Contratos entre módulos

Los contratos expresan el comportamiento esperado; los nombres de funciones y su forma concreta pueden ajustarse durante la implementación sin alterar los requisitos.

| Operación | Entrada | Resultado o fallo |
|---|---|---|
| `searchCities(texto, { signal })` | Nombre no vacío y señal opcional de cancelación. | Promesa con lista de `Ciudad`; lista vacía cuando no hay coincidencias. Error tipado ante red, tiempo de espera o respuesta inválida. |
| `getCurrentWeather(ciudad, { signal })` | Ciudad válida con coordenadas y señal opcional. | Promesa con `ResultadoClima` de esa ciudad; `null` por variable ausente. Error tipado ante fallo general o respuesta que no pueda procesarse. |
| `loadCityWeather(ciudadId)` | Identidad de ciudad. | Lecturas guardadas válidas por variable o conjunto vacío; si hay almacenamiento bloqueado o datos corruptos, resultado seguro y aviso al coordinador, sin interrumpir las consultas. |
| `saveCityWeather(ciudadId, lecturas)` | Solo lecturas exitosas y válidas de la misma ciudad. | Actualiza las variables incluidas preservando las demás; informa fallo de almacenamiento sin cancelar la presentación en memoria. |
| `refreshVariable(variable)` | Una de las tres variables. | Solicita datos y aplica solo la variable elegida; conserva las fechas y el almacenamiento de las otras. |
| `refreshAll()` | Ciudad activa. | Solicita datos y procesa las tres variables; establece el inicio del ciclo de actualización general. |

La aplicación debe distinguir la cancelación deliberada por cambio de ciudad o desmontaje de un error de red presentado al usuario. Un límite de espera configurable, inicialmente **10 segundos como meta propuesta**, produce un estado de error y permite reintentar. Se aplicará tanto a búsqueda como a consulta. La ejecución asíncrona permite que la interfaz continúe respondiendo mientras espera.

## 5. Adaptador y proveedor

El patrón **Adapter** transforma la respuesta de Open-Meteo a `ResultadoClima`. La coordinación y la interfaz trabajan con `temperatura`, `humedad` y `viento`, sin depender directamente de las claves del proveedor. Para sustituir el proveedor habrá que adaptar su consulta y conversión al mismo contrato, además de revisar las condiciones, la cobertura de ciudades, los errores y las unidades; el cambio de proveedor no queda garantizado solo por usar un adaptador.

El adaptador consulta `/v1/forecast` con `latitude`, `longitude` y `current=temperature_2m,relative_humidity_2m,wind_speed_10m`. Solicita `temperature_unit=celsius`, `wind_speed_unit=kmh` y `timeformat=unixtime`. Valida el objeto `current` y convierte cada variable disponible a la unidad del contrato. Convierte `current.time`, expresado en segundos Unix cuando esté disponible, a una fecha ISO 8601 en UTC. Las condiciones actuales provienen de modelos meteorológicos y varias consultas pueden devolver el mismo instante del dato. [API meteorológica de Open-Meteo](https://open-meteo.com/en/docs).

La búsqueda llama a `/v1/search` con el término en `name` y `language=es`. Si la respuesta válida omite `results` o entrega una lista vacía, el servicio devuelve `[]`. Si `results` tiene otro tipo o todas sus entradas son inválidas, se informa un error de respuesta. La integración comprobará las respuestas reales de ambos servicios. [API de geocodificación de Open-Meteo](https://open-meteo.com/en/docs/geocoding-api).

## 6. Flujos principales

### 6.1. Inicio y búsqueda de ciudad

1. `App.vue` inicia `useWeather`; se selecciona Comodoro Rivadavia desde la configuración y se inicia una consulta general.
2. El usuario ingresa un nombre. Si está vacío, la interfaz solicita un nombre y no consulta el servicio. Una búsqueda válida llama a `searchCities` y muestra carga sin cambiar la ciudad activa.
3. Si no hay coincidencias, se informa y se conserva la ciudad activa. Si las hay, se presentan el nombre y, cuando existan, la región y el país.
4. Al elegir una ciudad, el coordinador invalida y cancela lo posible de las solicitudes climáticas anteriores, asigna la nueva ciudad y comienza una consulta general. Solo puede recuperar lecturas guardadas con la identidad de la nueva ciudad.
5. El resultado solo se aplica si corresponde a la ciudad y generación de selección vigentes. Las respuestas obsoletas se descartan, incluso si la cancelación llegó demasiado tarde. La búsqueda usa su propio identificador para no mostrar resultados de un texto anterior.

### 6.2. Actualizaciones y concurrencia

```mermaid
sequenceDiagram
    actor U as Usuario
    participant V as Interfaz
    participant C as useWeather
    participant A as Adaptador
    participant P as Proveedor
    participant S as Almacenamiento
    U->>V: Actualizar temperatura
    V->>C: refreshVariable(temperatura)
    C->>A: getCurrentWeather(ciudad)
    A->>P: Solicitar tres variables
    P-->>A: Respuesta meteorológica
    A-->>C: ResultadoClima normalizado
    C->>C: Comprobar ciudad, solicitud y variable solicitada
    C->>S: Guardar solo temperatura válida
    C-->>V: Temperatura y fecha actualizadas
```

Para evitar solicitudes superpuestas innecesarias se propone mantener **una solicitud meteorológica activa por ciudad**:

1. Al comenzar se registra la identidad y generación de la ciudad, el instante real de inicio, un identificador de solicitud y el conjunto de variables solicitadas por las acciones de usuario o por el temporizador.
2. Si llega otra acción para la misma ciudad mientras la solicitud sigue pendiente, se fusiona su intención en ese conjunto, sin lanzar una segunda consulta. Por ejemplo, temperatura seguida de viento aplica ambas al terminar; temperatura seguida de «Actualizar todo» aplica las tres. La respuesta solo puede aplicarse a intenciones vigentes de la ciudad activa.
3. El ciclo general comienza cuando se inicia una consulta general o cuando se incorpora la primera acción general a una consulta individual en curso. Una repetición de la misma acción general pendiente comparte el resultado y conserva el vencimiento. Una acción individual por sí sola tampoco modifica el vencimiento.
4. Una respuesta válida actualiza y guarda únicamente las variables del conjunto solicitado. Para cada una, si el dato falta o es inválido, se mantiene y marca el valor anterior de esa ciudad, si existe; no se sustituye la caché por un dato inválido. Se informa la falla de las variables afectadas y se permite reintentar.
5. Si cambia la ciudad o se desmonta la vista, se invalida la generación, se intenta abortar la solicitud y no se aplican ni guardan sus respuestas tardías. Los errores por cancelación deliberada no se muestran como errores de conexión.

La intención general manual actualiza las tres variables. Las acciones individuales actualizan exclusivamente las variables activadas; si se fusionan varias acciones individuales, cada una autoriza su propia variable. Esta coordinación preserva RF-05 y RF-06 y evita tratar una respuesta de una ciudad anterior como vigente.

### 6.3. Errores, reintento y almacenamiento

Ante fallo de red, respuesta inválida o tiempo agotado, el coordinador termina la carga, muestra un mensaje claro y ofrece reintentar la operación correspondiente. Si existen valores anteriores de la misma ciudad y variable, los muestra con su fecha y un aviso de desactualización. Si no existen, informa que no hay datos disponibles. Si solo falla una parte de la respuesta, aplica las variables válidas solicitadas y trata las restantes como ausentes. El reintento de la búsqueda repite el término vigente. El reintento de clima conserva el alcance de la acción fallida y se descarta al cambiar de ciudad.

`weatherStorage` guarda cada lectura válida en una clave `myweather:v1:<ciudadId>:<variable>`. Al recuperar una lectura comprueba que la ciudad, la variable, el valor, la unidad y las fechas concuerden con el contrato. Ante un fallo se usa la lectura válida más reciente de esa ciudad y variable entre las disponibles en memoria y en el almacenamiento. Los errores, las entradas corruptas y los valores `null` quedan fuera de la escritura. Si `localStorage` está bloqueado o lleno, la aplicación continúa en memoria.

### 6.4. Temporizador y ciclo de vida

El primer inicio, la selección de ciudad y cada actualización general manual o automática establecen el inicio del ciclo general. Pasados cinco minutos desde el inicio de la última consulta general, se intenta una nueva actualización general; si ya hay una consulta activa de la misma ciudad, se fusiona conforme a la sección 6.2. Una acción individual no reinicia el contador.

Ante un fallo, el intervalo se mide desde el inicio del intento general y el reintento manual queda disponible; no se provoca un bucle inmediato de solicitudes. Al regresar a una pestaña suspendida se compara el momento actual con el último inicio general y se consulta si el intervalo ya venció. El navegador puede retrasar los temporizadores en segundo plano; no se ofrece ejecución con la página cerrada. Al desmontar la vista se limpian el temporizador y los observadores, se invalidan las solicitudes y se intenta cancelarlas.

## 7. Relación con los requisitos y verificación prevista

| Decisión | Requisitos | Verificación prevista |
|---|---|---|
| Búsqueda y ciudad inicial | RF-01–RF-03 | CA-01–CA-03 y CA-13 con resultados controlados. |
| Lecturas por variable y cuatro controles | RF-04–RF-06, RF-08 | CA-04 y CA-05, incluyendo conservación de fecha y caché de las otras variables. |
| Temporizador y ciclo de vida | RF-07, RNF-08 | Reloj controlado, retorno de pestaña, fusión y limpieza; CA-05 y CA-11. |
| Estados, tiempo de espera y recuperación | RF-09–RF-12, RNF-02–RNF-04 | CA-06–CA-08 y CA-12 con respuestas lentas, inválidas y parciales. |
| Identidad de ciudad y solicitud | RF-13, RNF-08 | CA-09 con respuestas que llegan fuera de orden; verificar también que no se guarde una respuesta invalidada. |
| Adaptador y límites entre módulos | RNF-01, RNF-07 | Prueba de conversión aislada, inspección de dependencias y verificación de HTTPS. |

Estas son pruebas **previstas**, no resultados obtenidos. La implementación podrá ajustar detalles del diseño manteniendo la trazabilidad y los criterios de aceptación de la SRS.
