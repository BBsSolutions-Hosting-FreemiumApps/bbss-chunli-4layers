#!/usr/bin/env node
// Valideert JSON-syntaxis, pages.json tegen de contractregels uit
// pages.schema.json, de nav↔pages-invariant en tokens.json↔tokens.css-drift.
// Dependency-vrij: node scripts/validate-content.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));

let errors = 0;
const fail = (msg) => { errors++; console.error(`FAIL  ${msg}`); };
const pass = (msg) => console.log(`ok    ${msg}`);

// 1. JSON-syntaxis
let pages, tokens, schema;
try { pages = readJson('basis-0/content/pages.json'); pass('pages.json is valide JSON'); }
catch (e) { fail(`pages.json parsefout: ${e.message}`); process.exit(1); }
try { tokens = readJson('basis-0/tokens/tokens.json'); pass('tokens.json is valide JSON'); }
catch (e) { fail(`tokens.json parsefaut: ${e.message}`); }
try { schema = readJson('basis-0/content/pages.schema.json'); pass('pages.schema.json is valide JSON'); }
catch (e) { fail(`pages.schema.json parsefout: ${e.message}`); process.exit(1); }

// 2. Renderer-contract: publieke whitelist aanwezig, overige top-level keys intern
const PUBLIC = ['navigation', 'cta', 'pages'];
for (const k of PUBLIC) if (!(k in pages)) fail(`verplichte publieke key "${k}" ontbreekt in pages.json`);
for (const k of Object.keys(pages)) {
  if (k === '$schema' || PUBLIC.includes(k)) continue;
  if (typeof pages[k] !== 'object' || pages[k] === null || pages[k].visibility !== 'internal')
    fail(`top-level key "${k}" in pages.json mist "visibility": "internal"`);
}
pass('renderer-contract: whitelist compleet, interne keys gemarkeerd');

// 3. sections[].type per schema-enum + verplichte velden per type
const allowedTypes = schema.$defs?.section?.properties?.type?.enum ?? [];
const required = {
  hero: ['heading', 'subheading', 'ctaKey'],
  highlights: ['heading', 'items'],
  'page-header': ['heading', 'subheading'],
  'contact-block': ['heading', 'body'],
  text: ['heading', 'body'],
  list: ['heading', 'items'],
  pricing: ['heading', 'items'],
  faq: ['heading', 'items'],
};
const allowedSectionKeys = new Set(['type', 'heading', 'subheading', 'body', 'ctaKey', 'items', 'links']);
// links (optioneel, alleen bedoeld voor contact-block): {label, href} met href-beperking
const LINK_HREF = /^\/|https?:\/\/|mailto:|tel:/;
// cta.href: interne route of direct contactkanaal — nooit externe URL's (die zitten in links)
const CTA_HREF = /^\/|mailto:|tel:/;
for (const p of pages.pages) {
  for (const f of ['id', 'slug', 'title', 'description', 'sections'])
    if (!(f in p)) fail(`pagina "${p.id ?? '?'}": verplicht veld "${f}" ontbreekt`);
  if (typeof p.slug !== 'string' || !p.slug.startsWith('/'))
    fail(`pagina "${p.id ?? '?'}": slug moet met "/" beginnen`);
  for (const s of p.sections ?? []) {
    if (!allowedTypes.includes(s.type)) {
      fail(`pagina "${p.id}": onbekend sections[].type "${s.type}" (toegestaan: ${allowedTypes.join(', ')})`);
      continue;
    }
    for (const f of required[s.type]) if (!(f in s)) fail(`pagina "${p.id}": sectie "${s.type}" mist verplicht veld "${f}"`);
    for (const k of Object.keys(s)) if (!allowedSectionKeys.has(k)) fail(`pagina "${p.id}": sectie "${s.type}" heeft onbekend veld "${k}"`);
    if (s.ctaKey && !pages.cta[s.ctaKey]) fail(`pagina "${p.id}": ctaKey "${s.ctaKey}" bestaat niet in cta`);
    for (const [k, c] of Object.entries(pages.cta))
      if (typeof c?.href !== 'string' || !CTA_HREF.test(c.href))
        fail(`cta "${k}": href "${c?.href}" voldoet niet aan het patroon ^(/|mailto:|tel:)`);
    if (s.links !== undefined) {
      if (!Array.isArray(s.links) || s.links.length === 0) fail(`pagina "${p.id}": sectie "${s.type}" — "links" moet een niet-lege array zijn`);
      for (const l of s.links) {
        if (!l || typeof l.label !== 'string' || !l.label.trim()) fail(`pagina "${p.id}": links-item mist "label"`);
        if (typeof l?.href !== 'string' || !LINK_HREF.test(l.href)) fail(`pagina "${p.id}": links-item "${l?.label}" heeft een href die niet begint met /, http(s)://, mailto: of tel:`);
      }
    }
  }
}
pass(`sections[] gevalideerd (${allowedTypes.length} toegestane types: ${allowedTypes.join(', ')})`);

// 4. nav⎔pages-invariant: elke navigatie-slug heeft een pagina
const slugs = new Set(pages.pages.map((p) => p.slug));
for (const item of [...pages.navigation.header, ...pages.navigation.footer])
  if (!slugs.has(item.slug)) fail(`navigatie-slug "${item.slug}" heeft geen pagina in pages[]`);
pass('navigation ↔ pages[] consistent (geen 404-links)');

// 5. tokens.css is een gegenereerd artefact, synchroon met tokens.json
const css = read('basis-0/tokens/tokens.css');
if (!/GEGENEREERD|GENERATED/i.test(css)) fail('tokens.css mist de markering "gegenereerd artefact"');
const flatten = (obj, acc = []) => {
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'meta') continue;
    if (v !== null && typeof v === 'object') flatten(v, acc);
    else acc.push(String(v).trim());
  }
  return acc;
};
const jsonValues = new Set(flatten(tokens));
const cssValues = new Set([...css.matchAll(/--[\w-]+\s*:\s*([^;]+);/g)].map((m) => m[1].trim()));
for (const v of jsonValues) if (!cssValues.has(v)) fail(`tokenwaarde "${v}" uit tokens.json ontbreekt in tokens.css`);
for (const v of cssValues) if (!jsonValues.has(v)) fail(`CSS-waarde "${v}" in tokens.css heeft geen token in tokens.json (drift)`);
pass('tokens.css synchroon met tokens.json (enige bron)');

if (errors) { console.error(`\n${errors} validatiefout(en)`); process.exit(1); }
console.log('\nAlle content-validaties geslaagd.');
