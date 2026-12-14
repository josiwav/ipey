import { routeUrl } from './site';

const base = import.meta.env.BASE_URL;

export const hrefFor = (route: string) => routeUrl(route, base);

export function currentRoute(url: URL) {
  if (url.hash.startsWith('#/')) return url.hash.slice(1).replace(/\/$/, '') || '/';
  if (!url.pathname.startsWith(base)) return '/404';
  const path = url.pathname.slice(base.length).replace(/(?:^|\/)index\.html$/, '').replace(/\/$/, '');
  return path ? `/${path}` : '/';
}
