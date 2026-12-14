import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';
import { indexableRoutes, routeUrl, siteUrl } from '../src/site';

const site = siteUrl(process.env.IPEY_SITE_URL);
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const address = server.httpServer.address();
assert(address && typeof address === 'object');
const origin = `http://127.0.0.1:${address.port}`;
const app = origin + site.pathname;
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

try {
  const sitemap = await fetch(new URL('sitemap.xml', app)).then(response => response.text());
  const robots = await fetch(new URL('robots.txt', app)).then(response => response.text());
  assert(robots.includes(new URL('sitemap.xml', site).href));
  for (const route of indexableRoutes) {
    const path = routeUrl(route, site.pathname);
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    const markup = await response.text();
    const canonical = new URL(path, site).href;
    assert(markup.includes(`rel="canonical" href="${canonical}"`), path);
    assert(markup.includes('<h1>'), path);
    assert(sitemap.includes(`<loc>${canonical}</loc>`), path);
  }
  for (const path of ['buscar/', '404.html']) {
    const markup = await fetch(new URL(path, app)).then(response => response.text());
    assert(markup.includes('content="noindex, follow"'), path);
  }

  const browser = await chromium.launch({ executablePath });
  try {
    const page = await browser.newPage();
    const problems: string[] = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });

    await page.goto(new URL('producto/netflix/', app).href);
    await expect(page.getByRole('radio')).toHaveCount(2);
    await page.reload();
    await expect(page.getByRole('link', { name: 'Consultar por WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/50555028220\?/);
    await page.goto(new URL('#/producto/free-fire', app).href);
    await expect(page.getByRole('radio')).toHaveCount(5);
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Streaming' }).click();
    await expect(page).toHaveURL(new URL('streaming/', app).href);
    await expect(page.locator('.product-card')).toHaveCount(5);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Free Fire', level: 1 })).toBeVisible();
    assert.deepEqual(problems, []);
  } finally {
    await browser.close();
  }
  console.log(`Pages: ${indexableRoutes.length} páginas estáticas, metadatos, recursos, navegación, recarga y enlaces antiguos verificados.`);
} finally {
  await server.close();
}
