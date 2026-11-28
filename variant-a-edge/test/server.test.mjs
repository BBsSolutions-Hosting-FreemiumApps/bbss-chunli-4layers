// Punt 3 — Debug & staging/preview: env-checks (debug hard-off in productie), auth, noindex.
// Plus punt 1/2 op routeniveau: 404 bij lek, DTO-only API, geen ruwe bron-route.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handleRequest } from '../src/server.mjs';

const source = JSON.parse(readFileSync(new URL('../../basis-0/content/pages.json', import.meta.url), 'utf8'));

const PROD = { NODE_ENV: 'production' };
const STAGING = { NODE_ENV: 'staging', STAGING_USER: 'user', STAGING_PASS: 'pass' };
const BASIC = 'Basic ' + Buffer.from('user:pass').toString('base64');

const call = (path, env, headers = {}, deps = {}) =>
  handleRequest(new Request(`https://a.klantnaam.example${path}`, { headers }), env, { source, ...deps });

// --- productie ---
test('productie: pagina → 200, zónder noindex, zónder debug', async () => {
  const res = await call('/', PROD);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-robots-tag'), null);
  const body = await res.text();
  assert.ok(!body.includes('name="robots"'));
  // faq-secties gebruiken legitiem <details> in de content; het debugblok is specifiek class="debug"
  assert.ok(!body.includes('<details class="debug"'));
});

test('productie: ?debug=1 → 404 (debug hard-off, genegeerd)', async () => {
  const res = await call('/?debug=1', PROD);
  assert.equal(res.status, 404);
  assert.ok(!(await res.text()).includes('<details'));
});

test('productie: /api/pages → 200 JSON met alléén whitelist keys', async () => {
  const res = await call('/api/pages', PROD);
  assert.equal(res.status, 200);
  const json = await res.text();
  assert.deepEqual(Object.keys(JSON.parse(json)).sort(), ['cta', 'navigation', 'pages']);
  assert.ok(!json.includes('visibility') && !json.includes('"meta"'));
});

test('onbekende route → 404; geen route serveert de ruwe bron', async () => {
  for (const p of ['/pages.json', '/tokens.json', '/basis-0/content/pages.json', '/meta', '/nope']) {
    const res = await call(p, PROD);
    assert.equal(res.status, 404, `${p} moet 404 geven`);
  }
});

// --- staging/preview ---
test('staging zonder auth → 401 + X-Robots-Tag noindex', async () => {
  const res = await call('/', STAGING);
  assert.equal(res.status, 401);
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal(res.headers.get('www-authenticate'), 'Basic realm="staging"');
});

test('staging met auth → 200, X-Robots-Tag noindex én meta-robots in head', async () => {
  const res = await call('/testimonials', STAGING, { authorization: BASIC });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
  const body = await res.text();
  assert.ok(body.includes('<meta name="robots" content="noindex, nofollow">'));
});

test('staging: ?debug=1 met auth → 200 met ingeklapt <details>-debugblok onderaan', async () => {
  const res = await call('/?debug=1', STAGING, { authorization: BASIC });
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.ok(body.includes('<details class="debug">'));
  assert.ok(body.trimEnd().endsWith('</html>'));
  assert.ok(body.indexOf('<details class="debug"') > body.indexOf('</main>'), 'debugblok staat onderaan, niet in hoofdcontent');
});

test('staging: ?debug=1 zónder auth → 401 (debug zit achter authenticatie)', async () => {
  const res = await call('/?debug=1', STAGING);
  assert.equal(res.status, 401);
});

test('staging: API-response heeft óók X-Robots-Tag noindex', async () => {
  const res = await call('/api/pages', STAGING, { authorization: BASIC });
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
});

// --- harde blokkade op routeniveau (punt 1) ---
test('guard-blokkade → harde 404, interne data nooit in response-body', async () => {
  const leakyMeta = { visibility: 'internal', secret: 'TOPGEHEIM-404' };
  const res = await call('/', PROD, {}, {
    renderPage: () => `<html><body><script>const m = ${JSON.stringify(leakyMeta)};</script></body></html>`,
  });
  assert.equal(res.status, 404);
  const body = await res.text();
  assert.ok(!body.includes('TOPGEHEIM-404'), 'geblokkeerde payload lekt alsnog');
});
