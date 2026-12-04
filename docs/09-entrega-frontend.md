# Entrega del frontend de MyWeather

**Versión:** 0.1.0 · **Fecha:** 28 de noviembre de 2026 · **Etapa:** C8

MyWeather se entrega como una aplicación web estática. El navegador consulta Open-Meteo por HTTPS y conserva la última lectura válida por ciudad y variable en el almacenamiento local. El proyecto incluye el código y las evidencias de la reingeniería. [Alcance](02-alcance.md) · [Resultados de aceptación](07-resultados-pruebas-frontend.md).

## Archivos de entrega

| Archivo en `output/entrega/` | Contenido y uso |
|---|---|
| `myweather-0.1.0-entrega.zip` | Código Vue, archivos de dependencias, pruebas, instrucciones, documentación, capturas y análisis de la aplicación original. Se descomprime para revisar o reconstruir el proyecto. |
| `myweather-0.1.0-sitio.zip` | Compilación estática con `index.html` en la raíz, los recursos de `assets/` y las licencias de dependencias. Es el archivo para publicar el sitio. |
| `SHA256SUMS.txt` | Huellas SHA-256 de ambos ZIP para comprobar que se copiaron íntegros. |

El paquete de código incluye la copia histórica de MyWeather y las bibliotecas de esa versión para reproducir el análisis. El paquete publicable contiene los archivos generados por Vite. [Informe de ingeniería inversa](../analisis-myweather/informe-ingenieria-inversa.md).

## Compilación y vista previa

Después de descomprimir el paquete de código, seguí el README para instalar con `npm ci`, compilar con `npm run build` y abrir la vista previa con `npm run preview`. Se necesita una versión compatible de Node.js indicada en las instrucciones. La compilación se guarda en `frontend/dist/`. [Instrucciones de ejecución](../README.md#ejecución-local).

Vite genera rutas relativas para los recursos, por lo que la misma compilación se puede servir en la raíz de un dominio o dentro de una subcarpeta. Si usás una subcarpeta, accedé con la barra final, por ejemplo `/myweather/`. El archivo `licencias-dependencias.md` se genera con el build. [Base relativa en Vite](https://vite.dev/guide/build.html#relative-base) · [Licencias de dependencias](https://vite.dev/config/build-options.html#build-license).

La compilación final pasó 32 pruebas de Vitest y 18 de Playwright en Edge. Una segunda instalación desde `package-lock.json` en una carpeta limpia generó los mismos cinco archivos de producción, con huellas SHA-256 idénticas. [Resultados por requisito](07-resultados-pruebas-frontend.md).

Se probó el ZIP del sitio extraído en un servidor estático local. En `/` se verificaron la carga inicial, la búsqueda de Rosario y la actualización general con Open-Meteo. En `/myweather/` se comprobó el mismo flujo con respuestas controladas. En ambos montajes se cargaron JavaScript, CSS, la imagen y el archivo de licencias.

Para reconstruir los ZIP, compilá primero y ejecutá el empaquetador desde la raíz del proyecto en PowerShell 7 en Windows.

```powershell
.\scripts\package-release.ps1
```

La versión de los nombres se toma de `frontend/package.json`. Las dependencias y archivos temporales generados al ejecutar o probar la aplicación quedan fuera del paquete de código. [Empaquetador](../scripts/package-release.ps1).

## Publicación y comprobación de la URL

El paquete está preparado para un alojamiento estático HTTPS. Una opción para este proyecto es **Cloudflare Pages con carga directa**, porque acepta el ZIP compilado desde el panel y el proyecto puede mantenerse en la carpeta actual. También puede usarse un alojamiento de la universidad que sirva los archivos del ZIP. [Carga directa en Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/direct-upload/).

En Cloudflare, abrí **Workers & Pages**, elegí la opción de crear un proyecto y cargar archivos directamente, y subí `myweather-0.1.0-sitio.zip`. Al finalizar, abrí la URL HTTPS que devuelve el panel.

Desde esa URL, confirmá la carga inicial de Comodoro Rivadavia, buscá otra ciudad y probá «Actualizar todo». En los resultados de búsqueda debe verse el crédito de GeoNames y junto al clima el de Open-Meteo, con enlaces a CC BY 4.0. La aplicación presenta las lecturas con formato local y hasta un decimal. El acceso gratuito al proveedor aplica al uso académico no comercial acordado. [Atribución de Open-Meteo](https://open-meteo.com/en/licence) · [Atribución geográfica](https://open-meteo.com/en/docs/geocoding-api#attribution) · [Condiciones de uso](https://open-meteo.com/en/terms).

| Registro | Estado |
|---|---|
| Alojamiento | Pendiente de acordar. |
| URL pública y verificación | Pendientes de la publicación. |

La vista previa local se utiliza para probar la misma compilación antes de publicarla. La disponibilidad del servicio meteorológico y el comportamiento en el dominio público se registrarán al verificar la URL.
