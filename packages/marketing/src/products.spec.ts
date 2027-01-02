import { Effect } from 'effect';
import { HttpServerResponse } from 'effect/http';
import { afterEach, expect, it, vi } from 'vitest';
import { productResponse } from './products.js';

const publicOrigin = 'https://froment.software';

async function get(path: string, host = 'froment.software', paddleDomainApproved = true) {
  const result = productResponse(new URL(path, publicOrigin), { host }, 'GET', {
    publicOrigin,
    paddleDomainApproved,
  });
  if (!result) throw new Error(`Unknown product: ${path}`);
  return HttpServerResponse.toWeb(await Effect.runPromise(result));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it('preserves the path and query for old hosts and missing slashes', async () => {
  const old = await get('/classic/changelog/?a=%2B&b=2', 'ocn.froment.software');
  expect(old.status).toBe(308);
  expect(old.headers.get('location')).toBe(`${publicOrigin}/tower/classic/changelog/?a=%2B&b=2`);
  const root = await get('/tower?lang=en');
  expect(root.headers.get('location')).toBe('/tower/?lang=en');
});

it('keeps purchases on existing shops while Paddle reviews the domain', async () => {
  for (const [product, path] of [
    ['wren', 'pricing/'],
    ['tower', 'pricing/'],
    ['ivoire', 'checkout/'],
    ['papier', 'pricing/index.html'],
  ]) {
    const order = await get(`/${product}/${path}?a=%2B`, 'froment.software', false);
    expect(order.status).toBe(302);
    expect(order.headers.get('location')).toBe(`https://${product}.froment.software/${path}?a=%2B`);
    expect(order.headers.get('cache-control')).toBe('no-store');
  }
});

it('resumes orders from the former shared Paddle link', async () => {
  const order = await get('/wren/pricing/?_ptxn=txn_example&lang=en');
  expect(order.headers.get('location')).toBe('/checkout/?_ptxn=txn_example&lang=en');
  expect(order.headers.get('cache-control')).toBe('no-store');
});

it('keeps the transaction in the browser and rewrites public addresses', async () => {
  const source = vi.fn(
    async () =>
      new Response(
        '<link rel="canonical" href="https://tower.froment.software/thanks/"><img src="/logo.png">',
        { headers: { 'content-type': 'text/html' } },
      ),
  );
  vi.stubGlobal('fetch', source);
  const page = await get('/tower/thanks/?txn=example');
  expect(source).toHaveBeenCalledWith(
    'https://tower.froment.software/thanks/',
    expect.objectContaining({ redirect: 'manual', headers: { 'x-froment-pages': 'origin' } }),
  );
  expect(await page.text()).toBe(
    '<link rel="canonical" href="https://froment.software/tower/thanks/"><img src="/tower/logo.png">',
  );
});

it('keeps redirects within the selected site and rejects a Pages redirect loop', async () => {
  vi.stubGlobal('fetch', async () =>
    Response.redirect('https://tower.froment.software/classic/', 301),
  );
  const page = await get('/tower/classic?x=1');
  expect(page.headers.get('location')).toBe('/tower/classic/?x=1');
  vi.stubGlobal('fetch', async () =>
    Response.redirect('https://froment.software/tower/classic/', 301),
  );
  const loop = await get('/tower/classic');
  expect(loop.status).toBe(502);
});

it('leaves other paths to the marketing server', () => {
  for (const path of ['/en', '/fr', '/tower-extra/', '/api/version', '/example/']) {
    expect(
      productResponse(new URL(path, publicOrigin), {}, 'GET', {
        publicOrigin,
        paddleDomainApproved: false,
      }),
    ).toBeUndefined();
  }
});
