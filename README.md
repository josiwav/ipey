# Ipey · tienda digital

Catálogo responsive de streaming y gaming con React 19, TypeScript, Vite y Lucide. Funciona sin backend, registro ni pagos. Los fondos del kit visual, los logotipos y la fuente Inter se sirven localmente; no carga imágenes ni fuentes de terceros en tiempo de ejecución.

[**Ver la web de Ipey**](https://josiwav.github.io/ipey/) | [Streaming](https://josiwav.github.io/ipey/streaming/) | [Juegos](https://josiwav.github.io/ipey/juegos/)

La compilación prepara páginas estáticas para Inicio, las categorías, los productos y la información comercial. La tienda integra el hero y los fondos aprobados. La [integración del kit visual v3](docs/INTEGRACION-KIT-V3.md) se conserva como historial.

## Desarrollo

Requisitos: Node.js 22.12 o superior (validado con 24.22.1), npm.

```sh
npm ci --cache /tmp/ipey-npm-cache
npm run dev
```

Ejecutar desde la raíz del repositorio. `npm run build` comprueba tipos y crea `dist/`; `npm run preview` sirve el resultado. `npm test` verifica las reglas comerciales. `npx playwright test --workers=2` verifica navegación y solicitudes en escritorio y móvil. Las pruebas usan Chromium del sistema cuando existe `/usr/bin/chromium`; también admiten `CHROMIUM_PATH` o el navegador instalado mediante `npx playwright install chromium`. Las pruebas de compra inyectan datos ficticios solo en el navegador de prueba, sin cambiar el catálogo publicado ni enviar mensajes.

## Estructura y edición

Las tarjetas y fichas usan los fondos y logotipos locales de public/recursos. El manifiesto src/data/approvedVisuals.json registra el orden y los encuadres del hero, el fondo de cada servicio y sus fuentes. ServiceArtwork y ServiceIdentity componen el fondo, el degradado y el logotipo.

- `src/catalog.ts`: productos, variantes, características, duración en meses, diamantes, disponibilidad, precios, promociones, condiciones; y objeto `business` con nombre, moneda, contacto, WhatsApp y políticas.
- `src/commerce.ts`: validación, precios, promociones, resumen y enlaces oficiales `wa.me`.
- `src/main.tsx`, `src/App.tsx`: entrada, composición de páginas y rutas.
- `src/hooks/useStore.ts`: estado único de navegación, búsqueda, filtros y ordenación.
- `src/hooks/usePresentation.ts`, `src/layouts/StoreLayout.tsx`: cambio de presentación desde 1024 px sin desmontar el contenido ni perder el ID o plan seleccionado.
- `src/components/desktop/`, `src/components/mobile/`: header, hero, categorías, banner y footer de cada referencia; controles propios de cada presentación.
- `src/components/shared/`, `src/data/presentation.ts`: tarjetas, marcas, recursos, FAQ, resumen y contenido común.
- `src/data/visualAssets.ts`, `src/components/shared/ArtworkBackground.tsx`: rutas de los recursos aprobados y capas independientes de imagen y contraste.
- `src/pages/`: Inicio, catálogo, detalle y páginas informativas.
- `src/styles/`: tokens, base, componentes compartidos, páginas y composición independiente de escritorio/móvil.
- `src/commerce.test.ts`, `e2e/`: pruebas de negocio y navegador.
- `src/site.ts` y `scripts/generate-pages.tsx`: origen canónico, metadatos, HTML estático, sitemap y robots.

Para habilitar una modalidad, configurar un precio numérico mayor que cero y `available: true`; el producto debe tener `active: true`. Cambiar condiciones y características con información comercial comprobada. La moneda se centraliza en `business.currency`; todos los precios usan esa moneda. `previousPrice` solo produce una promoción si supera al precio actual y el producto tiene `offer: true` y la variante está disponible. Los precios desconocidos son `null` y se muestran como «Consultar precio». No hay descuentos o beneficios inventados. Desactivar un producto con `active: false`. Nuevos juegos usan `category: 'gaming'` y variantes con `diamonds`; siguen el flujo de ID de jugador. Para otros tipos de identificador será necesario ampliar su validación.

El contacto de WhatsApp se configura una sola vez en `business.whatsapp` dentro de `src/catalog.ts`. El número se escribe en formato internacional, solo dígitos. Las consultas sin precio abren un borrador con el producto y la modalidad; una solicitud de Free Fire solo pide el ID de jugador cuando tiene precio válido y disponibilidad confirmada. El cliente decide cuándo enviar el mensaje.

En `business.purchasePolicies`, deja en `null` las políticas de pago, entrega, cancelación y garantías que aún no se hayan confirmado. La página de condiciones solo muestra los textos que completes. Revisa también el responsable legal, la moneda, las modalidades, las condiciones por producto y la privacidad antes de habilitar ventas.

## Publicación en GitHub Pages

GitHub Pages está configurado para desplegar con Actions. Las ediciones normales de código en `main` no ejecutan el despliegue. El workflow `.github/workflows/pages.yml` permite dos solicitudes explícitas: ejecutarlo desde la interfaz marcando `publicar`, o modificar `.github/pages-publication.json` en un commit dirigido a `main`. Cambiar ese archivo solicita publicar la revisión completa de ese commit.

Una vez que el propietario autorice expresamente la publicación:

1. En el repositorio, abrir Settings → Pages y elegir GitHub Actions como origen.
2. En Actions, elegir **Publicar en GitHub Pages (manual)** → Run workflow, seleccionar `main` y marcar `publicar`.
3. Como alternativa desde Codex, tras la autorización del propietario y las verificaciones, actualizar `requested_at` y `reason` de `.github/pages-publication.json`, incluir los cambios aprobados en un commit y subirlo a `main`. La modificación de ese archivo dispara la publicación sin usar la API de GitHub.
4. El workflow verifica los pull requests con las pruebas comerciales, la compilación, Playwright y las rutas estáticas. Las ejecuciones de publicación pasan esas mismas comprobaciones antes de subir `dist/` y desplegar en `github-pages`.
5. Obtener la URL real del resultado del despliegue; abrir Inicio, Streaming y Juegos, recargar sus rutas y comprobar recursos y consola.
6. Solo después de verificar esa URL, agregar al inicio de este README un enlace destacado **Ver la web** con la dirección real y guardar el cambio en `main`.

No se requiere añadir credenciales al código. El workflow usa el `GITHUB_TOKEN` temporal administrado por Actions y permisos limitados al despliegue. La activación de Pages necesita permisos administrativos del repositorio; ejecutar el workflow necesita permisos de Actions. No se cambia la visibilidad del repositorio.

La URL canónica predeterminada es `https://josiwav.github.io/ipey/`. El build crea archivos `index.html` para rutas como `/ipey/streaming/` y `/ipey/producto/netflix/`. GitHub Pages sirve esos directorios sin reescrituras. Las URLs antiguas con `#/` siguen abriendo la página correspondiente cuando se ejecuta JavaScript. Los fragmentos no se envían al servidor, por lo que el sitemap enumera únicamente las rutas limpias.

Si en el futuro se configura un dominio propio, define `IPEY_SITE_URL` con la URL HTTPS y el prefijo reales, tanto en la compilación local como en las variables de Actions. Configura el dominio y DNS en GitHub Pages antes de publicar. GitHub Pages sirve `robots.txt` bajo el prefijo del proyecto; los buscadores aplican el archivo del origen cuando está en la raíz. Envía el sitemap del proyecto a Search Console tras comprobar el dominio.

## Presentación

Las dos imágenes adjuntas más recientes sustituyen las decisiones visuales anteriores. Desde 1024 px se muestran header horizontal, búsqueda visible, seis paneles diagonales continuos, categorías compactas, cinco tarjetas de streaming, banner horizontal y footer en columnas. En móvil se muestran header de dos filas, hero con seis tarjetas en dos filas, categorías ilustradas, streaming en distribución 2+2+Spotify horizontal, banner gaming, información, FAQ y footer propio.

Entre 768 y 1023 px la composición móvil se amplía para tablet. Hasta 379 px el hero coloca las seis tarjetas debajo del texto para conservar la legibilidad. Ambos heros son estáticos, sin carrusel. Los textos y estados comerciales salen del mismo catálogo.

Los once WebP de `public/visual/assets/` suman aproximadamente 200 KB y se copian sin cambios desde el kit. Fondos `<img>` con `object-fit: cover`, contraste CSS y logos SVG/PNG con `object-fit: contain` son capas independientes. Netflix y Spotify usan sus wordmarks completos cuando corresponde. El hero, banner y categorías tienen recursos específicos. Inter se sirve como WOFF2 local con su licencia. Consulta la [procedencia de los recursos](public/visual/README.md). Los informes anteriores son documentación histórica.

## Capturas reales

Capturas completas generadas desde la compilación de producción bajo `/ipey/`, sin alterar el catálogo. La [entrega del kit v3](docs/INTEGRACION-KIT-V3.md) incluye doce tamaños, páginas funcionales y comparaciones con las referencias.

### Inicio

![Inicio de escritorio de Ipey](docs/capturas/kit-v3/inicio-1440x900.png)

[Ver Inicio en móvil](docs/capturas/kit-v3/inicio-390x844.png) · [Comparación escritorio](docs/capturas/kit-v3/comparacion-escritorio.png) · [Comparación móvil](docs/capturas/kit-v3/comparacion-movil.png)

### Streaming

[Escritorio](docs/capturas/kit-v3/streaming-1440.png) · [Móvil](docs/capturas/kit-v3/streaming-390.png)

### Juegos

[Escritorio](docs/capturas/kit-v3/juegos-1440.png) · [Móvil](docs/capturas/kit-v3/juegos-390.png)

Para regenerarlas, en una terminal ejecutar `npm run build` y `npm run preview -- --port 4173 --base /ipey/`; en otra, `npm run screenshots`. Puede ajustarse `CAPTURE_URL` si cambia el servidor y `CHROMIUM_PATH` para otro ejecutable. Sin Chromium del sistema, instalar el navegador con `npx playwright install chromium`.

## Validación

- `npm run build`: TypeScript y compilación de producción.
- `npm test`: pruebas comerciales para solicitudes, consultas y enlaces.
- `npm run test:e2e`: pruebas de navegador en escritorio, móvil y tablet, con navegación limpia y antigua, consultas, solicitudes y diseño responsive.
- `npm run test:pages`: comprueba las páginas, el sitemap, las rutas directas y los enlaces antiguos en la compilación de producción.
- `npm run screenshots`: genera 30 capturas de producción y dos comparaciones con las referencias; verifica `/ipey/`, recarga de rutas, fondos `<img>`, logotipos, errores y desbordamiento. Guarda métricas en `docs/capturas/kit-v3/verificacion.json`.

Las pruebas verifican los enlaces de WhatsApp sin enviar mensajes. La prueba de contratación usa precios ficticios aislados del catálogo comercial. La emulación móvil en Chromium no sustituye pruebas en dispositivos físicos Android o iPhone.

## Antes de abrir las ventas

Confirmar precios, moneda, modalidades autorizadas, disponibilidad, características, región y compatibilidad, métodos de pago, plazos, entrega, cancelaciones, reembolsos, garantías, identidad del responsable y privacidad. Revisar el uso comercial de las plataformas. La tienda no afirma afiliación oficial. No se guardan pedidos ni IDs en almacenamiento del navegador o servidor; al continuar a WhatsApp el usuario comparte el resumen con ese servicio. Ajustar políticas al negocio y jurisdicción antes de vender.
