# MyWeather

Aplicación web de consulta meteorológica por ciudad. El frontend usa Vue 3, JavaScript, Vite y Tailwind CSS. La documentación del proyecto incluye la [arquitectura](docs/03-arquitectura.md), la [especificación de requisitos](docs/02-especificacion-requisitos-srs.md) y el [plan de construcción](docs/04-plan-construccion-frontend.md).

La pantalla principal consulta Open-Meteo al abrir, al elegir otra ciudad y cada cinco minutos mientras la pestaña está visible. También permite actualizar una o las tres variables manualmente y reintentar ante fallos. El navegador guarda la última lectura válida por ciudad y variable. [Consultas manuales](docs/07-consultas-manuales.md) · [Actualización automática y recuperación](docs/08-actualizacion-y-recuperacion.md).

Los servicios de Open-Meteo se pueden verificar por separado. El comando `npm run check:open-meteo`, desde `frontend/`, consulta la ciudad inicial y las tres variables en la API pública. [Integración con Open-Meteo](docs/06-integracion-open-meteo.md).

## Ejecución local

Usá Node.js 22.12 o posterior de la rama 22, o Node.js 24 o posterior, con npm. Desde la raíz del proyecto, ejecutá estos comandos y abrí la dirección que indica Vite.

```sh
cd frontend
npm ci
npm run dev
```

Desde `frontend/` podés generar y revisar la versión de producción que Vite guarda en `dist/`.

```sh
npm run build
npm run preview
```

## Entrega

El paquete de entrega reúne el código, los requisitos, el diseño y las pruebas. El paquete del sitio contiene la compilación que se sube a un alojamiento estático. La guía explica cómo reproducir los ZIP y comprobar la URL al publicar. [Guía de entrega](docs/09-entrega-frontend.md).

## Pruebas

Desde `frontend/`, Vitest verifica los servicios y la coordinación de solicitudes. Playwright comprueba en el navegador la búsqueda, las actualizaciones, los errores y la adaptación a distintos anchos con respuestas controladas.

Los resultados por requisito, las versiones de los navegadores y las capturas están en el [informe de verificación](docs/07-resultados-pruebas-frontend.md).

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

Si ya tenés Microsoft Edge, podés usarlo desde PowerShell.

```powershell
$env:PLAYWRIGHT_CHANNEL = 'msedge'
npm run test:e2e
```

