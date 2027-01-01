import { NodeHttpServer } from '@effect/platform-node';
import type { PublicRuntimeConfigValue } from '@froment/contracts';
import { Config, Effect, Layer, Schema } from 'effect';
import { HttpRouter, HttpServerRequest, HttpServerResponse, HttpStaticServer } from 'effect/http';
import { createServer } from 'node:http';
import { parseChangelog } from '@froment/l10n/changelog';
import changelogText from '../../../CHANGELOG.md';
import { changelogFeed } from './changelog/feed.js';
import { filigraneResponse, isFiligraneRequest } from './filigrane/filigrane.js';
import { notesFeed } from './notes/feed.js';
import { productResponse } from './products.js';

const releases = parseChangelog(changelogText);
import { Deployment, DeploymentLive } from './deployment/deployment.js';
import { RuntimeConfiguration, RuntimeConfigurationLive } from './runtime-config.js';

export const makeMarketingServerLayer = (options: {
  readonly port: number;
  readonly publicOrigin: string;
  readonly paddleDomainApproved: boolean;
  readonly backofficeOrigin: string;
  readonly staticRoot: string;
  readonly runtimeConfig: PublicRuntimeConfigValue;
}) =>
  HttpRouter.serve(HttpStaticServer.layer({ root: options.staticRoot, index: 'index.html' }), {
    middleware: (application) =>
      Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest;
        if (request.method !== 'GET' && request.method !== 'HEAD') return yield* application;
        const url = new URL(request.url, options.publicOrigin);
        if (/^\/(?:fr|en)\/services\/(?:creation|renovation)\/?$/.test(url.pathname)) {
          return HttpServerResponse.redirect(`https://sacha.house/${url.search}#services`, {
            status: 301,
          });
        }
        if (/^\/(?:fr|en)\/who\/?$/.test(url.pathname)) {
          return HttpServerResponse.redirect(`https://sacha.house/${url.search}`, { status: 301 });
        }
        const product = productResponse(url, request.headers, request.method, options);
        if (product) return yield* product;
        if (request.method !== 'GET') return yield* application;
        if (url.pathname === '/api/health') return HttpServerResponse.jsonUnsafe({ status: 'ok' });
        if (url.pathname === '/api/version') {
          const deployment = yield* Deployment;
          return HttpServerResponse.jsonUnsafe(deployment.metadata, {
            headers: { 'cache-control': 'no-store' },
          });
        }
        if (url.pathname === '/notes/feed')
          return HttpServerResponse.text(notesFeed(options.publicOrigin), {
            contentType: 'application/atom+xml; charset=utf-8',
            headers: {
              'content-language': 'fr',
              'cache-control': 'no-cache',
              'x-content-type-options': 'nosniff',
            },
          });
        if (url.pathname === '/changelog/feed')
          return HttpServerResponse.text(changelogFeed(options.publicOrigin, releases), {
            contentType: 'application/atom+xml; charset=utf-8',
            headers: {
              'content-language': 'fr',
              'cache-control': 'no-cache',
              'x-content-type-options': 'nosniff',
            },
          });
        if (url.pathname === '/runtime-config.js')
          return HttpServerResponse.text(
            `globalThis.fromentRuntimeConfig=${JSON.stringify(options.runtimeConfig)};document.documentElement.dataset.appEnvironment=globalThis.fromentRuntimeConfig.appEnvironment;document.documentElement.dataset.sitePhase=globalThis.fromentRuntimeConfig.sitePhase;`,
            {
              contentType: 'text/javascript; charset=utf-8',
              headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
            },
          );
        if (isFiligraneRequest(url)) return filigraneResponse();
        if (url.pathname === '/') return HttpServerResponse.redirect('/en');
        if (url.pathname === '/backoffice' || url.pathname.startsWith('/backoffice/')) {
          const destination = new URL(options.backofficeOrigin);
          destination.pathname = url.pathname.slice('/backoffice'.length) || '/';
          destination.search = url.search;
          return HttpServerResponse.redirect(destination);
        }
        if (url.pathname === '/quote' || url.pathname.startsWith('/quote/')) {
          return HttpServerResponse.redirect(
            new URL(url.pathname + url.search, options.backofficeOrigin),
          );
        }
        return yield* application;
      }),
    disableLogger: true,
  }).pipe(Layer.provide(NodeHttpServer.layer(createServer, { port: options.port })));

export const MarketingServerLive = Layer.unwrap(
  Effect.gen(function* () {
    const port = yield* Config.Int('PORT').pipe(Config.withDefault(3000));
    const publicUrl = yield* Config.schema(Schema.URL, 'PUBLIC_ORIGIN');
    const staticRoot = yield* Config.String('STATIC_ROOT');
    const runtime = yield* RuntimeConfiguration;
    const deployment = yield* Deployment;
    return makeMarketingServerLayer({
      port,
      publicOrigin: publicUrl.origin,
      paddleDomainApproved: runtime.marketing.paddleDomainApproved,
      backofficeOrigin: runtime.marketing.backofficeOrigin,
      staticRoot,
      runtimeConfig: { ...runtime.application, commit: deployment.metadata.commit },
    });
  }),
);

export const MarketingDependenciesLive = Layer.merge(RuntimeConfigurationLive, DeploymentLive);
