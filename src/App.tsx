import { useEffect, useRef, type MouseEvent } from 'react';
import { business } from './catalog';
import { currentRoute, hrefFor } from './routing';
import { indexableRoutes, pageDetails } from './site';
import { usePresentation } from './hooks/usePresentation';
import { useStore } from './hooks/useStore';
import { StoreLayout } from './layouts/StoreLayout';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { DetailPage } from './pages/DetailPage';
import { InformationPage } from './pages/InformationPage';

export function App() {
  const store = useStore();
  const presentation = usePresentation();
  const mobile = presentation === 'mobile';
  const { name, description } = pageDetails(store.route, store.current);
  const previousRoute = useRef(store.route);

  useEffect(() => {
    document.title = `${name} · ${business.name}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(hrefFor(store.route), canonical.href).href;
    if (previousRoute.current !== store.route) {
      document.getElementById('contenido')?.focus({ preventScroll: true });
      previousRoute.current = store.route;
    }
  }, [name, description, store.route]);

  function followInternalLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;

    const url = new URL(link.href);
    if (url.origin !== location.origin || url.hash || url.search) return;
    const route = currentRoute(url);
    if (!indexableRoutes.includes(route) && route !== '/buscar') return;
    event.preventDefault();
    store.navigate(route);
  }

  return (
    <div onClick={followInternalLink}>
      <a className="skip-link" href="#contenido" onClick={event => {
        event.preventDefault();
        document.getElementById('contenido')?.focus();
        document.getElementById('contenido')?.scrollIntoView();
      }}>Saltar al contenido</a>
      <StoreLayout store={store} presentation={presentation}>
        {store.route === '/' ? <HomePage store={store} presentation={presentation} />
          : store.current ? <DetailPage key={store.current.id} product={store.current} mobile={mobile} />
          : store.category || store.route === '/buscar' ? <CatalogPage store={store} mobile={mobile} />
          : <InformationPage route={store.route} />}
      </StoreLayout>
    </div>
  );
}
