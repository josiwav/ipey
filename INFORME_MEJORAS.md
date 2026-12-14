# Informe de mejoras de Ipey

## Estado inicial

La revisión inicial `a1c9078` contenía una tienda estática de React, TypeScript y Vite con seis productos. El encabezado y el título HTML todavía mostraban «marca». El WhatsApp provisional bloqueaba tanto el contacto comercial como la consulta de las opciones sin precio. La navegación dependía de fragmentos `#/`, que el servidor no recibe. La compilación y las seis pruebas comerciales iniciales pasaban. Playwright pasó 51 de 53 pruebas. Las dos fallas visuales exigían un degradado de 90 grados cuando el CSS ya usaba uno de 108 grados.

## Implementación y archivos

| Área | Archivos principales | Cambio |
| --- | --- | --- |
| Compra y contacto | `src/catalog.ts`, `src/commerce.ts`, `src/pages/DetailPage.tsx` | Contacto comercial centralizado, consultas por modalidad, importes reales cuando existen y revisión de solicitudes con precio y disponibilidad confirmados. |
| Atención al cliente | `src/pages/InformationPage.tsx`, `src/data/presentation.ts`, encabezados y pies de página | FAQ y contacto revisados. Las políticas comerciales se muestran cuando el propietario completa sus valores. |
| Diseño | `src/pages/HomePage.tsx`, componentes compartidos y `src/styles/` | Accesos a Streaming y Juegos tras la portada, fichas más legibles, un solo degradado en tarjetas, contraste más alto, foco visible, botones más cómodos y animación breve del menú móvil. Tendencias conserva su contenido y tiene un control visible para pausar el movimiento. |
| Recursos | `src/data/approvedVisuals.json`, `src/data/visualAssets.ts`, `public/recursos/`, `public/logos/`, `public/ipey.svg`, `public/ipey-social.jpg` | WebP, variantes compactas, carga diferida fuera de la portada, prioridad para el primer recurso del catálogo, favicon e imagen para compartir. |
| SEO y rutas | `index.html`, `src/site.ts`, `src/routing.ts`, `src/hooks/useStore.ts`, `src/App.tsx`, `vite.config.ts`, `scripts/generate-pages.tsx` | 13 rutas indexables con HTML, enlaces, título, descripción, URL canónica y Open Graph. Sitemap, robots, datos estructurados de sitio y página 404. Las rutas antiguas con fragmentos siguen funcionando. |
| Validación y entrega | `src/commerce.test.ts`, `e2e/`, `scripts/check-pages.ts`, scripts de capturas, `package.json`, `.github/workflows/pages.yml`, `README.md` | Pruebas comerciales, visuales y de producción. Verificación de pull requests y publicación explícita desde `main`, condicionada a las pruebas. |

## Experiencia comercial

El número configurado es **+505 5502 8220**. El enlace general abre WhatsApp y los enlaces de las fichas incluyen servicio o juego, modalidad o paquete, duración cuando aplica y precio válido cuando existe. La consulta de una recarga sin precio omite el ID de jugador. Una solicitud configurada valida el ID antes de mostrar el resumen en el navegador. WhatsApp recibe la solicitud como borrador editable. En las pruebas se inspeccionaron el destino y el texto del enlace y se usaron precios ficticios aislados del catálogo de producción. Se verificaron diez aperturas desde el encabezado, pie, contacto y fichas en Chromium móvil y de escritorio con la red interceptada. El proxy denegó el acceso directo a WhatsApp, por lo que quedó pendiente una prueba en la aplicación real.

El catálogo conserva las opciones existentes. Las opciones sin importe muestran «Consultar precio» y el sitio no anuncia como disponibles las modalidades que todavía requieren confirmación.

## Comparación visual

En escritorio, la portada conserva el montaje de plataformas y da paso al catálogo antes de Tendencias. En móvil, los accesos principales aparecen debajo de la portada y la ficha de Netflix muestra la acción de consulta tras las modalidades. Se revisaron capturas comparativas de Inicio a 390 y 1440 px y de Netflix a 390 px, además de capturas finales de Inicio y Netflix a los ocho anchos solicitados. [Inicio en móvil](docs/capturas/mejoras/inicio-390.jpg) · [Inicio en escritorio](docs/capturas/mejoras/inicio-1440.jpg) · [Ficha de Netflix](docs/capturas/mejoras/netflix-390.jpg) El entorno bloqueó durante la revisión el acceso directo a la web publicada y a las tiendas externas consultadas. Las referencias disponibles fueron la compilación original y las capturas y guías incluidas en el repositorio.

## Rendimiento y Lighthouse

Lighthouse 13.8.0 sobre Inicio, con compilaciones de producción servidas en local por el mismo tipo de servidor estático. Estas mediciones de laboratorio no incluyen la compresión, caché o red del CDN publicado.

| Perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | Transferencia |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Móvil | 71 → 85 | 100 → 100 | 96 → 100 | 100 → 100 | 22,2 s → 3,7 s | 9.027 → 1.164 KiB |
| Escritorio | 79 → 98 | 96 → 100 | 96 → 100 | 100 → 100 | 4,1 s → 1,1 s | 9.859 → 1.274 KiB |

La transferencia cayó cerca del 87 % en ambos perfiles. El rendimiento móvil sigue por debajo del objetivo orientativo de 95. La compilación final produjo 84,15 kB de JS y 9,42 kB de CSS comprimidos con gzip, frente a 83,10 y 9,27 kB al inicio. El icono alternativo de Free Fire pasó de 501 a 272 kB, y el fondo de servicio usado por la tienda pasó de 1.473 a 151 kB en escritorio y de 621 a 84 kB en móvil. El fotograma tardío en móvil sigue siendo el mayor margen de mejora. Conviene medirlo en Pages antes de decidir si merece la pena prerenderizar la portada interactiva y dividir el JavaScript por página.

Se conservó Inter local. Las portadas del hero siguen cargando al inicio y la primera tarjeta del catálogo se precarga porque Lighthouse la identificó como el recurso de mayor impacto en el LCP móvil. Las demás tarjetas y las imágenes editoriales de Tendencias usan carga diferida. La compilación mantiene el mismo conjunto de dependencias de la aplicación.

## Seguridad

- La URL de WhatsApp valida el número antes de construir un destino fijo en `https://wa.me/`. `URLSearchParams` codifica los mensajes. El ID solo se acepta con 6 a 15 dígitos en solicitudes de recarga con una modalidad configurada.
- La interfaz usa el escape de React para el contenido. El HTML estático usa renderizado de React y escapa el JSON-LD y el XML. La CSP de producción restringe scripts y conexiones al mismo origen y bloquea formularios nativos, objetos y cambios de la URL base. El CSS en línea sigue permitido para los estilos React de las portadas.
- Las acciones están fijadas a commits verificados y usan el entorno Node.js 24 de GitHub Actions. La compilación usa lectura del repositorio y evita persistir las credenciales de checkout. Solo el trabajo de despliegue recibe permisos de Pages y OIDC. Los pull requests no despliegan.
- `npm audit --audit-level=low` informó cero vulnerabilidades. La revisión de patrones en los archivos del proyecto no encontró claves privadas ni tokens reconocibles. Son comprobaciones puntuales del código y las dependencias disponibles en la fecha de revisión.

## Accesibilidad y pruebas

| Comprobación | Resultado |
| --- | --- |
| `npm run build` | Compilación y TypeScript correctos. |
| `npm test` | 7 pruebas comerciales aprobadas. |
| `npm run test:pages` | 13 páginas verificadas con carga directa, recarga, recursos, sitemap y navegación antigua. |
| `npm run test:e2e` | 58 pruebas aprobadas, sin fallos ni omisiones. |
| Revisión responsive | Seis páginas a 320, 360, 390, 414, 768, 1024, 1440 y 1920 px. Las 48 combinaciones terminaron sin desbordamientos, recortes en los elementos revisados, respuestas HTTP fallidas ni errores de consola. |
| axe-core | 10 auditorías WCAG automatizadas a 390 y 1440 px, sin infracciones detectadas. |

Se verificó la navegación con teclado, el foco al cambiar de página y al cerrar el menú, las etiquetas de formularios, las áreas de interacción y la reducción de movimiento. La evidencia automatizada cubre Chromium con tamaños emulados. Queda pendiente una sesión manual con lector de pantalla y dispositivos físicos.

## Pendientes del negocio y publicación

Completar precios, moneda, compatibilidad y región, disponibilidad, características, plazos de entrega, métodos de pago, cancelaciones, reembolsos, garantías e identidad legal del responsable. Las políticas se configuran en `business.purchasePolicies` y la disponibilidad por modalidad en `src/catalog.ts`. Conviene revisar las autorizaciones de comercialización y las políticas con el responsable antes de habilitar ventas.

Las comprobaciones de producción se ejecutaron con el prefijo real `/ipey/` en local. Tras una publicación autorizada, verificar las rutas, el sitemap y la URL canónica en GitHub Pages, registrar el sitemap en Search Console y medir con datos de campo. En un futuro dominio propio, ajustar `IPEY_SITE_URL` y confirmar Pages y DNS.
