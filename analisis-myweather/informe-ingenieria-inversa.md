# MyWeather — informe de ingeniería inversa

**Etapa:** análisis de la aplicación original  
**Fecha de análisis:** 28 de noviembre de 2026  
**Fuente:** `MyWeather.zip`, entregado como proyecto original.  
**Alcance de este informe:** revisión del código, compilación y prueba exploratoria de la interfaz. El comportamiento de un servicio externo debe verificarse en las condiciones reales de despliegue.

## 1. Objetivo y método

Comprender la arquitectura y el funcionamiento actuales, identificar los problemas que afectan al usuario y obtener una base para el rediseño. Se inspeccionaron los archivos del proyecto y se compiló una copia del código Java. Después se abrió la aplicación y se probaron sus dos botones.

La copia se conserva en `MyWeather/`, junto a este informe. El archivo ZIP original no se modificó. Las clases compiladas de la prueba están en `bin/`.

## 2. Sistema actual

MyWeather es una aplicación de escritorio Java con interfaz Swing. El proyecto está configurado para Java 7 y fue preparado para Eclipse. Incluye Apache Axis 1.4 y otras bibliotecas para consumir un servicio SOAP de clima. El punto de entrada es `MyWeather/src/edu/myweather/monolitic/Main.java`.

La clase `MyWeather/src/edu/myweather/monolitic/FullLogic.java` reúne la construcción de la ventana, las acciones de los botones, las llamadas de red y el procesamiento de las respuestas XML. Los archivos de `MyWeather/src/NET/webserviceX/www/` contienen clases generadas para acceder al servicio.

Flujo de una consulta:

```text
Usuario pulsa Actualizar
  → ActionListener de Swing
  → FullLogic llama al cliente SOAP de Apache Axis
  → servicio externo GlobalWeather
  → respuesta XML
  → extracción de temperatura o humedad
  → actualización de la etiqueta en la ventana
```

La ciudad y el país están fijados en el código como Comodoro Rivadavia y Argentina. La ventana tiene dos valores y dos botones independientes: uno para temperatura y otro para humedad. No se encontró un selector de ciudad, dato de viento, botón general ni actualización periódica en la aplicación original.

## 3. Entorno y ejecución de la prueba

- Sistema: Windows, con JDK 17.0.12.
- Compilación: `javac --release 7 -encoding UTF-8`, con las bibliotecas incluidas en el ZIP.
- Resultado: la compilación finalizó correctamente. El compilador advirtió que el nivel Java 7 es obsoleto y señaló operaciones no verificadas en una clase generada.
- Ejecución: se abrió la ventana «My Weather» y se observaron los dos botones y las etiquetas inicialmente vacías.
- Apache Axis indicó que no encontró clases opcionales de soporte de adjuntos. En esta prueba no se determinó que esa advertencia fuera la causa del fallo de consulta.

### Resultado de las pruebas exploratorias

| Prueba | Resultado observado | Límite de la observación |
|---|---|---|
| Iniciar la aplicación | Se abrió una ventana con temperatura, humedad y dos botones «Actualizar». | No demuestra que el servicio meteorológico funcione. |
| Consultar temperatura | No se mostró un valor ni un mensaje de error en la ventana. La consola registró `java.net.UnknownHostException` para el servidor configurado. | No se puede distinguir, solo con esta prueba, entre indisponibilidad del dominio y restricciones de DNS o red del entorno. |
| Consultar humedad | Tampoco se mostró un valor ni un mensaje de error. La consola registró el mismo tipo de error; la traza pasa por el hilo de eventos de Swing. | La falla ocurrió rápidamente en este entorno; no se reprodujo un congelamiento prolongado. |

No fue posible validar valores meteorológicos correctos: ninguna de las dos consultas obtuvo una respuesta del servicio original en este entorno. No se afirma por ello que el servicio haya desaparecido ni que la aplicación vaya a fallar de la misma forma en cualquier red.

## 4. Hallazgos del código

| ID | Hallazgo y evidencia | Consecuencia |
|---|---|---|
| H01 | La acción de humedad llama a `getCurrentHumedad()` directamente en el manejador del botón (`FullLogic.java:96–103`). La llamada de red ocurre en ese flujo (`:139–150`). | Si la respuesta tarda, el hilo de eventos de Swing queda ocupado y la ventana puede dejar de responder. Es una causa probable del congelamiento informado; no se reprodujo una demora prolongada en la prueba. |
| H02 | La temperatura se consulta en un hilo de trabajo y desde allí se llama a `label2.setText()` (`FullLogic.java:76–90`). | Swing debe actualizar sus componentes en el hilo de eventos; este acceso puede producir comportamientos impredecibles. |
| H03 | Las excepciones de consulta se imprimen en consola y los métodos devuelven `null` (`FullLogic.java:120–155`). Algunas excepciones al interpretar XML se ignoran (`:158–207`). | La persona usuaria no recibe una explicación útil del fallo. En ambas pruebas la ventana quedó sin valor ni mensaje de error. |
| H04 | La ventana, la comunicación y el análisis XML están en `FullLogic`; las rutas de temperatura y humedad repiten la construcción del cliente y el procesamiento (`:120–207`). | Un cambio de proveedor o de formato obliga a revisar varias partes de una misma clase y dificulta probarlas por separado. |
| H05 | Los parámetros de ciudad y país están escritos directamente en ambas llamadas (`FullLogic.java:123–127, 142–146`). | El usuario no puede seleccionar otra ubicación. |
| H06 | La interfaz usa posicionamiento absoluto (`FullLogic.java:33–34` y llamadas a `setBounds`). | Su adaptación a distintas dimensiones y dispositivos es limitada. |
| H07 | La aplicación configura un endpoint SOAP por HTTP en el código (`FullLogic.java:123–125, 142–144`); no se observa un tiempo de espera configurado por la aplicación. | Existe dependencia directa del proveedor y el tiempo de respuesta puede afectar la experiencia. La disponibilidad real del servicio no quedó determinada por esta prueba. |

## 5. Relación con el sistema propuesto

| Situación original | Respuesta prevista en el rediseño |
|---|---|
| Dos controles independientes: temperatura y humedad. | Mantener controles para esas variables, incorporar viento y un cuarto botón para actualizar todo. |
| Una clase mezcla interfaz, consulta y XML. | Separar componentes de presentación, coordinación y acceso al proveedor. |
| Ciudad fija. | Buscar y seleccionar una ciudad, con Comodoro Rivadavia como opción inicial. |
| Solicitudes sin información visible al fallar. | Indicar carga y error, permitir reintento y mostrar la última consulta guardada de la misma ciudad con su fecha. |
| No hay temporizador de consulta. | Consultar cada cinco minutos mientras la aplicación esté abierta; comprobar la antigüedad al volver a una pestaña suspendida. |
| Dependencia del formato SOAP original. | Usar Open-Meteo y un adaptador que convierta su respuesta al modelo propio de la aplicación. |

La aplicación web propuesta sería una reimplementación en otra tecnología. La equivalencia funcional y la corrección de los problemas deberán demostrarse mediante pruebas de la nueva versión; el análisis actual no acredita que esas correcciones ya estén implementadas.

## 6. Pendientes y decisiones

Los puntos 1–3 reflejan las preguntas abiertas al momento del análisis original. **Actualización posterior:** el usuario confirmó que la aplicación será pública, que alcanza con una interfaz adaptable y que cada botón individual actualizará solo su variable; la instalación queda como una posible mejora futura. Los documentos vigentes de alcance y SRS registran estas decisiones.

1. Confirmar si la red de usuarios suscriptos requiere acceso restringido. Por ahora se asume que la suscripción se gestiona fuera de esta aplicación.
2. Precisar si se exige instalación en los dispositivos o si alcanza con acceso desde un navegador adaptable.
3. En la especificación, definir cómo se comportará cada control individual cuando la API permita recuperar todas las variables en una sola consulta.
4. Determinar el plazo y la disponibilidad de trabajo para convertir las estimaciones en un calendario real y mantener el avance actualizado.
5. Verificar el funcionamiento del nuevo proveedor, sus límites de uso, atribución y condiciones aplicables al proyecto.

## 7. Reproducción local de la compilación

Desde la carpeta `analisis-myweather`, en PowerShell:

```powershell
$projectPath = Join-Path (Get-Location) 'MyWeather'
$outputPath = Join-Path (Get-Location) 'bin'
$jdkBin = 'C:\Program Files\Java\jdk-17\bin'
New-Item -ItemType Directory -Force -Path $outputPath | Out-Null
$sourceFiles = Get-ChildItem -LiteralPath (Join-Path $projectPath 'src') -Filter '*.java' -Recurse | ForEach-Object { $_.FullName }
& (Join-Path $jdkBin 'javac.exe') --release 7 -encoding UTF-8 -cp (Join-Path $projectPath 'jars\*') -d $outputPath $sourceFiles
$classPath = $outputPath + ';' + (Join-Path $projectPath 'jars\*')
& (Join-Path $jdkBin 'java.exe') -cp $classPath edu.myweather.monolitic.Main
```

Se necesita un JDK cuyo compilador admita `--release 7`; si está instalado en otra ruta, ajustar `$jdkBin`. El acceso al servicio original depende de la red y del estado del proveedor.
