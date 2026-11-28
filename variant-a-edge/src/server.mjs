// Edge-style request handler voor Variant A.
// - Elke non-production response krijgt X-Robots-Tag: noindex, nofollow (staging/preview).
// - Staging/preview kan achter HTTP basic auth (STAGING_USER/STAGING_PASS).
// - ?debug=1 is hard-off in productie (→ 404) en elders alleen ná auth; debug staat in een <details>-blok onderaan.
// - Alleen whitelist-routes: pagina-slugs + /api/pages (DTO-only). Alles else → 404.
// - De guard blokkeert een response (→ 404) zodra interne bron-data in de output zou zitten.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderPage, renderApiJson } from './render.mjs';
import { assertNoInternalLeak } from './guard.mjs';

const defaultSourcePath = join(dirname(fileURLToPath(import.meta.url)), '../../basis-0/content/pages.json');

const NOINDEX = { 'x-robots-tag': 'noindex, nofollow' };

const isAuthorized = (request, env) => {
  const expected = 'Basic ' + Buffer.from(`${env.STAGING_USER}:${env.STAGING_PASS ?? ''}`).toString('base64');
  return request.headers.get('authorization') === expected;
};

export async function handleRequest(request, env = {}, deps = {}) {
  const url = new URL(request.url);
  const path = url.pathname;
  const isProduction = (env.NODE_ENV ?? 'production') === 'production';
  const source = deps.source ?? JSON.parse(readFileSync(deps.sourcePath ?? defaultSourcePath, 'utf8'));

  const baseHeaders = { 'content-type': 'text/html; charset=utf-8', ...(isProduction ? {} : NOINDEX) };

  // 1. Staging/preview achter authenticatie (alleen als STAGING_USER is geconfigureerd)
  if (!isProduction && env.STAGING_USER && !isAuthorized(request, env))
    return new Response('Unauthorized', { status: 401, headers: { 'www-authenticate': 'Basic realm="staging"', ...NOINDEX } });

  // 2. Debug hard-off in productie: ?debug=1 → 404 (genegeerd)
  const wantsDebug = url.searchParams.get('debug') === '1';
  if (wantsDebug && isProduction) return new Response('Not Found', { status: 404, headers: baseHeaders });

  try {
    // 3. Publieke data-response: DTO-only allowlist, nooit de ruwe bron
    if (path === '/api/pages') {
      const json = (deps.renderApiJson ?? renderApiJson)(source);
      assertNoInternalLeak(json, source); // harde blokkade vóór response, los van de renderer
      return new Response(json, {
        status: 200,
        headers: { 'content-type': 'application/json; charset=utf-8', ...(isProduction ? {} : NOINDEX) },
      });
    }

    // 4. Pagina-routes op slug; onbekend → 404
    const slug = path.endsWith('/') && path !== '/' ? path.slice(0, -1) : path;
    const html = (deps.renderPage ?? renderPage)({
      source,
      slug,
      noindex: !isProduction,
      debug: wantsDebug && !isProduction,
    });
    if (html === null) return new Response('Not Found', { status: 404, headers: baseHeaders });
    assertNoInternalLeak(html, source); // harde blokkade vóór response, los van de renderer
    return new Response(html, { status: 200, headers: baseHeaders });
  } catch (err) {
    // Guard-blokkade (INTERNAL LEAK) of renderfout → harde 404, interne data nooit naar de bezoeker
    console.error(`[variant-a] response geblokkeerd voor ${path}: ${err.message}`);
    return new Response('Not Found', { status: 404, headers: baseHeaders });
  }
}
