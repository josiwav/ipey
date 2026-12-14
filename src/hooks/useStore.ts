import { useEffect, useState } from 'react';
import { catalog, type Product } from '../catalog';
import { purchasable, validPrice } from '../commerce';
import { currentRoute, hrefFor } from '../routing';

export type Filters = { category: string; availability: string; max: string };
export const emptyFilters: Filters = { category: '', availability: '', max: '' };

export function useStore() {
  const [route, setRoute] = useState(() => currentRoute(new URL(location.href)));
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>({ ...emptyFilters });
  const [sort, setSort] = useState('name');

  useEffect(() => {
    const update = () => {
      setRoute(currentRoute(new URL(location.href)));
      window.scrollTo(0, 0);
    };
    addEventListener('popstate', update);
    addEventListener('hashchange', update);
    return () => {
      removeEventListener('popstate', update);
      removeEventListener('hashchange', update);
    };
  }, []);

  const products = catalog.filter(product => product.active);
  const category = route === '/streaming' ? 'streaming' : route === '/juegos' ? 'gaming' : null;
  const current = products.find(product => route === `/producto/${product.id}`);
  const { availability, max } = filters;
  const filtered = products.filter(product =>
    (!(category || filters.category) || product.category === (category || filters.category)) &&
    (!query || `${product.name} ${product.description}`.toLowerCase().includes(query.trim().toLowerCase())) &&
    (!availability || product.variants.some(variant => purchasable(product, variant))) &&
    (!max || product.variants.some(variant => validPrice(variant) && variant.price! <= Number(max)))
  ).sort((first, second) => {
    const price = (product: Product) => Math.min(...product.variants.filter(validPrice).map(variant => variant.price!));
    const byName = first.name.localeCompare(second.name);
    if (sort === 'name') return byName;
    const firstPrice = price(first);
    const secondPrice = price(second);
    if (!Number.isFinite(firstPrice)) return Number.isFinite(secondPrice) ? 1 : byName;
    if (!Number.isFinite(secondPrice)) return -1;
    return (sort === 'asc' ? firstPrice - secondPrice : secondPrice - firstPrice) || byName;
  });

  const reset = () => { setQuery(''); setFilters({ ...emptyFilters }); setSort('name'); };
  const navigate = (path: string, clear = true) => {
    if (clear) reset();
    const href = hrefFor(path);
    if (location.pathname !== href || location.hash || location.search) history.pushState(null, '', href);
    setRoute(path);
    window.scrollTo(0, 0);
  };
  const active = route === '/' ? '/' : category === 'streaming' || current?.category === 'streaming' ? '/streaming'
    : category === 'gaming' || current?.category === 'gaming' ? '/juegos' : null;
  return { route, query, setQuery, filters, setFilters, sort, setSort, products, category, current, filtered, reset, navigate, active };
}

export type Store = ReturnType<typeof useStore>;
