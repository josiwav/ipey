import { business, catalog, type Product } from './catalog';

export const defaultSiteUrl = 'https://josiwav.github.io/ipey/';
export const homeDescription = 'Explora servicios de streaming y paquetes de Free Fire en Ipey. Compara modalidades y consulta precios y disponibilidad por WhatsApp.';

export const sectionDetails: Record<string, { name: string; description: string }> = {
  '/': { name: 'Streaming y recargas de juegos', description: homeDescription },
  '/streaming': { name: 'Servicios de streaming', description: 'Compara las modalidades de Netflix, Disney+, HBO Max, Crunchyroll y Spotify en Ipey.' },
  '/juegos': { name: 'Recargas de juegos', description: 'Consulta los paquetes de diamantes de Free Fire y el proceso de solicitud por ID de jugador.' },
  '/contacto': { name: 'Contacto', description: business.contact },
  '/preguntas': { name: 'Preguntas frecuentes', description: 'Consulta cómo elegir una modalidad, preguntar su precio y preparar una solicitud por WhatsApp.' },
  '/condiciones': { name: 'Condiciones', description: business.terms },
  '/privacidad': { name: 'Privacidad', description: business.privacy },
  '/buscar': { name: 'Búsqueda del catálogo', description: homeDescription },
};

export function pageDetails(route: string, product?: Product) {
  return product
    ? { name: product.name, description: product.description }
    : sectionDetails[route] ?? { name: 'Página no encontrada', description: 'Encuentra el catálogo y los canales de contacto de Ipey.' };
}

export function siteUrl(value = defaultSiteUrl) {
  const url = new URL(value || defaultSiteUrl);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('IPEY_SITE_URL debe ser una URL HTTPS sin credenciales, parámetros ni fragmentos.');
  }
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

export const indexableRoutes = [
  ...Object.keys(sectionDetails).filter(route => route !== '/buscar'),
  ...catalog.filter(product => product.active).map(product => `/producto/${product.id}`),
];

export function routeUrl(route: string, base: string) {
  return route === '/' ? base : `${base}${route.slice(1)}/`;
}
