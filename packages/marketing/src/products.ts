import { Effect } from 'effect';
import { HttpServerResponse as Response } from 'effect/http';
import { catalogue, type Product } from '@froment/l10n';
import { productPage } from './product-page.js';

const products = new Map<string, Product>(catalogue.map((entry) => [entry.id, entry]));
const ivoirePages = ['', 'pricing/', 'terms/', 'privacy/', 'refunds/', 'imprint/'];
const legacyDomain = /^([a-z]+)\.froment\.software(?::\d+)?$/i;
const aliases = new Map([
  ['ocn', 'tower'],
  ['desktop', 'paravent'],
]);

function publicLinks(text: string, product: string) {
  return text
    .replace(
      /(\b(?:href|src|poster|action|srcset|data-changelog)=["']|url\(["']?)\/(?!\/)/gi,
      `$1/${product}/`,
    )
    .replace(
      /https:\/\/([a-z]+)\.froment\.software(?=\/|["'<\s]|$)\/?/gi,
      (original, name: string) => {
        const slug = aliases.get(name) ?? name;
        return products.has(slug) ? `https://froment.software/${slug}/` : original;
      },
    );
}

const shops = new Set([
  'classeur',
  'cliche',
  'feuille',
  'inspecteur',
  'ivoire',
  'papier',
  'tower',
  'wren',
]);

interface Options {
  readonly publicOrigin: string;
  readonly paddleDomainApproved: boolean;
}

export function productResponse(
  url: URL,
  headers: Readonly<Record<string, string | undefined>>,
  method: 'GET' | 'HEAD',
  options: Options,
) {
  const host = legacyDomain.exec(headers['host']?.toLowerCase() ?? '')?.[1] ?? '';
  const legacy = aliases.get(host) ?? host;
  if (legacy && products.has(legacy)) {
    return Effect.succeed(
      Response.redirect(`${options.publicOrigin}/${legacy}${url.pathname}${url.search}`, {
        status: 308,
      }),
    );
  }
  const product = url.pathname.split('/')[1];
  const entry = products.get(product);
  if (!entry) return undefined;
  const prefix = `/${product}/`;
  if (url.pathname === `/${product}`) {
    return Effect.succeed(Response.redirect(prefix + url.search, { status: 308 }));
  }
  const path = url.pathname.slice(prefix.length);
  const pricing = /^pricing(?:\/(?:index\.html)?)?$/.test(path);
  const ivoireCheckout = product === 'ivoire' && /^checkout(?:\/(?:index\.html)?)?$/.test(path);
  if (!options.paddleDomainApproved && ((shops.has(product) && pricing) || ivoireCheckout)) {
    return Effect.succeed(
      Response.redirect(`https://${product}.froment.software/${path}${url.search}`, {
        headers: { 'cache-control': 'no-store' },
      }),
    );
  }
  // Paddle used the Wren pricing page for orders from every product.
  if (product === 'wren' && pricing && url.searchParams.has('_ptxn')) {
    return Effect.succeed(
      Response.redirect('/checkout/' + url.search, {
        headers: { 'cache-control': 'no-store' },
      }),
    );
  }
  if (product === 'ivoire' && path === 'sitemap.xml') {
    const entries = ivoirePages.map(
      (page) => `<url><loc>https://froment.software/ivoire/${page}</loc></url>`,
    );
    return Effect.succeed(
      Response.text(
        // oxlint-disable-next-line anti-slop/no-natural-language-literals -- The sitemap namespace is fixed by the XML format.
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`,
        { contentType: 'application/xml' },
      ),
    );
  }
  const base = `https://${product}.froment.software/`;
  const source = base + path;
  return Effect.tryPromise({
    try: async (signal) => {
      const range = /\.(mp3|mp4|ogg|webm|wav)$/i.test(path) && headers['range'];
      // Cloudflare redirects visitors to the public path. Only the server requests the original file.
      const requestHeaders = { 'x-froment-pages': 'origin' };
      const upstream = await fetch(source, {
        method,
        redirect: 'manual',
        signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
        headers: range ? { ...requestHeaders, range } : requestHeaders,
      });
      const status = upstream.status;
      if (status >= 300 && status < 400) {
        await upstream.body?.cancel();
        const location = upstream.headers.get('location');
        const next = location && new URL(location, source).href;
        if (!next || !next.startsWith(base) || next === source)
          return Response.empty({ status: 502 });
        return Response.redirect(prefix + next.slice(base.length) + url.search, { status });
      }
      const contentType = upstream.headers.get('content-type') ?? 'application/octet-stream';
      const outgoing = new Headers({
        'content-type': contentType,
        'x-content-type-options': 'nosniff',
      });
      const cache = upstream.headers.get('cache-control');
      if (cache) outgoing.set('cache-control', cache);
      if (method === 'HEAD') return Response.empty({ status, headers: outgoing });
      if (
        /^(text\/(html|css|xml|plain|javascript)|application\/(xml|atom\+xml|rss\+xml|javascript|manifest\+json|json))\b/i.test(
          contentType,
        )
      ) {
        let body = publicLinks(await upstream.text(), product);
        const page = path.replace(/index\.html$/, '');
        if (
          product === 'ivoire' &&
          status === 200 &&
          ivoirePages.includes(page) &&
          !body.includes('rel="canonical"')
        ) {
          body = body.replace(
            '</head>',
            // oxlint-disable-next-line anti-slop/no-natural-language-literals -- The canonical link contains only HTML metadata.
            `<link rel="canonical" href="https://froment.software/ivoire/${page}">\n</head>`,
          );
        }
        if (status === 200 && contentType.startsWith('text/html')) {
          body = productPage(body, entry, page);
        }
        return Response.text(body, { status, contentType, headers: outgoing });
      }
      for (const key of ['accept-ranges', 'content-range']) {
        const value = upstream.headers.get(key);
        if (value) outgoing.set(key, value);
      }
      return Response.fromWeb(
        new globalThis.Response(upstream.body, { status, headers: outgoing }),
      );
    },
    catch: () => Response.empty({ status: 502 }),
  }).pipe(Effect.catch((response) => Effect.succeed(response)));
}
