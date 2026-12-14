import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { business, catalog, type Product } from '../src/catalog';
import { catalog as visuals } from '../src/data/approvedVisuals.json';
import { questions } from '../src/data/presentation';
import { indexableRoutes, pageDetails, routeUrl, siteUrl } from '../src/site';

const site = siteUrl(process.env.IPEY_SITE_URL);
const template = await readFile('dist/index.html', 'utf8');
const absoluteUrl = (route: string) => new URL(routeUrl(route, site.pathname), site).href;
const href = (route: string) => routeUrl(route, site.pathname);
const image = new URL('ipey-social.jpg', site).href;
const products = catalog.filter(product => product.active);
const firstStreaming = products.find(product => product.category === 'streaming');
const leadCard = visuals.find(visual => (visual.id === 'hbo' ? 'max' : visual.id) === firstStreaming?.id)?.service.cardArt;
const policy = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'";

function ProductLinks({ items }: { items: Product[] }) {
  return <ul>{items.map(product => <li key={product.id}><a href={href(`/producto/${product.id}`)}>{product.name}</a></li>)}</ul>;
}

function StaticPage({ route, product }: { route: string; product?: Product }) {
  const { name, description } = pageDetails(route, product);
  const category = route === '/streaming' ? 'streaming' : 'gaming';
  return (
    <main className="shell static-page">
      <nav aria-label="Principal">
        <a href={href('/')}>Ipey</a>
        <a href={href('/streaming')}>Streaming</a>
        <a href={href('/juegos')}>Juegos</a>
        <a href={href('/contacto')}>Contacto</a>
      </nav>
      <h1>{name}</h1>
      <p>{description}</p>
      {route === '/' && <ProductLinks items={products} />}
      {(route === '/streaming' || route === '/juegos') && <ProductLinks items={products.filter(item => item.category === category)} />}
      {product && <ul>{product.variants.map(variant => <li key={variant.id}>{variant.name}</li>)}</ul>}
      {(product || route === '/contacto') && <p><a href={`https://wa.me/${business.whatsapp}`}>Consultar por WhatsApp</a></p>}
      {route === '/preguntas' && <dl>{questions.map(([question, answer]) => <React.Fragment key={question}><dt>{question}</dt><dd>{answer}</dd></React.Fragment>)}</dl>}
      <footer><a href={href('/preguntas')}>Ayuda</a><a href={href('/condiciones')}>Condiciones</a><a href={href('/privacidad')}>Privacidad</a></footer>
    </main>
  );
}

for (const route of [...indexableRoutes, '/buscar', '/404']) {
  const product = products.find(item => `/producto/${item.id}` === route);
  const { name, description } = pageDetails(route, product);
  const title = `${name} · ${business.name}`;
  const indexable = indexableRoutes.includes(route);
  const metadata = renderToStaticMarkup(
    <>
      <meta httpEquiv="Content-Security-Policy" content={policy} />
      <title>{title}</title>
      <meta name="description" content={description} />
      {indexable ? <link rel="canonical" href={absoluteUrl(route)} /> : <meta name="robots" content="noindex, follow" />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={business.name} />
      <meta property="og:locale" content="es_NI" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={absoluteUrl(route)} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Ipey · Streaming y recargas de juegos" />
      <meta name="twitter:card" content="summary_large_image" />
      {route === '/' && leadCard && <link rel="preload" as="image" href={site.pathname + leadCard} fetchPriority="high" />}
    </>
  );
  const schema = route === '/' ? {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: business.name,
    url: site.href,
    inLanguage: 'es-NI',
  } : null;
  const structuredData = schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : '';
  const markup = template
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace(/<title>[^<]*<\/title>/, () => metadata + structuredData)
    .replace('<div id="root"></div>', () => `<div id="root">${renderToStaticMarkup(<StaticPage route={route} product={product} />)}</div>`);
  const file = route === '/404' ? 'dist/404.html' : join('dist', route.slice(1), 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, markup);
}

const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const urls = indexableRoutes.map(route => `  <url><loc>${escapeXml(absoluteUrl(route))}</loc></url>`).join('\n');
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', site).href}\n`);
await writeFile('dist/.nojekyll', '');
