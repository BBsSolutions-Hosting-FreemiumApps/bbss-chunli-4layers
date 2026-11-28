// Punt 1 — visibility: internal: harde blokkade (throw) vóór render/response, niet visueel verbergen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertNoInternalLeak } from '../src/guard.mjs';
import { renderPage, renderApiJson } from '../src/render.mjs';

const realSource = JSON.parse(readFileSync(new URL('../../basis-0/content/pages.json', import.meta.url), 'utf8'));

test('guard laat schone publieke output door', () => {
  const html = renderPage({ source: realSource, slug: '/', noindex: true, debug: false });
  assert.doesNotThrow(() => assertNoInternalLeak(html, realSource));
});

test('guard blokkeert geserialiseerde interne key in output', () => {
  const source = { ...structuredClone(realSource), meta: { visibility: 'internal', secret: 'TOPGEHEIM' } };
  const contaminated = `<html><script>const x = ${JSON.stringify(source.meta)};</script></html>`;
  assert.throws(() => assertNoInternalLeak(contaminated, source), /INTERNAL LEAK/);
});

test('guard blokkeert de "visibility"-marker zelf in output', () => {
  const source = { ...structuredClone(realSource), meta: { visibility: 'internal' } };
  assert.throws(() => assertNoInternalLeak('<div data-x="{"visibility":"internal"}"></div>', source), /visibility/);
});

test('renderPage zelf blokkeert bij lek: guard draait vóór retourneren', () => {
  // simuleer een lek: bron whose meta-serialisatie in een publiek veld zit
  const leaky = structuredClone(realSource);
  leaky.pages[0].title = JSON.stringify(leaky.meta); // meta-waarde in publiek veld → guard moet afgaan
  assert.throws(() => renderPage({ source: leaky, slug: '/', noindex: false, debug: false }), /INTERNAL LEAK/);
});

test('renderApiJson is DTO-only: interne key absent uit JSON-response', () => {
  const json = renderApiJson(realSource);
  const parsed = JSON.parse(json);
  assert.deepEqual(Object.keys(parsed).sort(), ['cta', 'navigation', 'pages']);
  assert.ok(!json.includes('"meta"'));
  assert.ok(!json.includes('visibility'));
});
