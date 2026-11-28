#!/usr/bin/env node
// Governance-checks: de harde 1-Live-regel (frontmatter ↔ status­tabel synchroon),
// hoofddomein nooit als actieve URL bij een STANDBY-variant, en DNS-neutrale
// placeholders in alle getrackte bestanden.
// Dependency-vrij: node scripts/validate-governance.mjs
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

let errors = 0;
const fail = (msg) => { errors++; console.error(`FAIL  ${msg}`); };
const pass = (msg) => console.log(`ok    ${msg}`);

// 1. STATUS.md-frontmatter: 1-Live-regel en interne consistentie
const status = read('STATUS.md');
const fmMatch = status.match(/^---\r?\n([\s\S]*?)\r?\n---/);
if (!fmMatch) { fail('STATUS.md mist YAML-frontmatter (machine-leesbare statusbron)'); process.exit(1); }
const fm = fmMatch[1];

const liveVariant = (fm.match(/^live_variant:\s*(\S+)/m) || [])[1];
if (!liveVariant) fail('frontmatter: veld "live_variant" ontbreekt');
const variantStatuses = {};
for (const m of fm.matchAll(/^  ([a-c]):\s*\r?\n\s+status:\s*(\w+)/gm))
  variantStatuses[m[1]] = m[2];
for (const v of ['a', 'b', 'c'])
  if (!variantStatuses[v]) fail(`frontmatter: variants.${v}.status ontbreekt`);

const liveCount = Object.values(variantStatuses).filter((s) => s === 'live').length;
if (liveCount > 1) fail(`meer dan één variant op "live" in frontmatter (${liveCount}) — schending van de 1-Live-regel`);
if (liveVariant === 'none') {
  if (liveCount !== 0) fail(`live_variant=none, maar ${liveCount} variant(en) staat/staan op "live"`);
} else {
  if (!['a', 'b', 'c'].includes(liveVariant)) fail(`live_variant="${liveVariant}" is geen a/b/c/none`);
  else if (variantStatuses[liveVariant] !== 'live')
    fail(`live_variant=${liveVariant}, maar variants.${liveVariant}.status="${variantStatuses[liveVariant]}"`);
  for (const v of ['a', 'b', 'c'].filter((x) => x !== liveVariant))
    if (variantStatuses[v] === 'live') fail(`variant ${v} staat op "live" terwijl ${liveVariant} de live_variant is`);
}
pass(`1-Live-regel: live_variant=${liveVariant}, ${liveCount} variant(en) op "live"`);

// 2. Frontmatter ↔ mens-leesbare status­tabel synchroon
const tableStatus = {};
for (const m of status.matchAll(/\*\*Variant ([ABC])\*\*[^\n]*\|\s*`(LIVE|STANDBY)`/g))
  tableStatus[m[1].toLowerCase()] = m[2].toLowerCase();
for (const v of ['a', 'b', 'c']) {
  if (!tableStatus[v]) { fail(`status­tabel: rij voor Variant ${v.toUpperCase()} ontbreekt`); continue; }
  const fmExpected = variantStatuses[v] === 'live' ? 'live' : 'standby';
  if (tableStatus[v] !== fmExpected)
    fail(`status-drift bij Variant ${v.toUpperCase()}: tabel=${tableStatus[v].toUpperCase()}, frontmatter=${variantStatuses[v]}`);
}
pass('frontmatter en status­tabel synchroon');

// 3. Hoofddomein nooit als actieve URL bij een STANDBY-variant
const liveDomain = (fm.match(/^live_domain:\s*"?([^"\s]+)"?/m) || [])[1];
if (liveDomain) {
  const liveHost = liveDomain.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  for (const [v, st] of Object.entries(variantStatuses)) {
    if (st === 'live') continue;
    const m = fm.match(new RegExp(`^  ${v}:[\\s\\S]*?preview_url:\\s*"?([^"\\s]+)"?`, 'm'));
    if (m && m[1].includes(liveHost))
      fail(`standby-variant ${v} heeft het hoofddomein (${liveHost}) als preview_url — hoofddomein is bestemming, geen actieve status`);
  }
  pass('hoofddomein niet als actieve URL bij een standby-variant');
}

// 4. DNS-neutrale placeholders in alle getrackte bestanden
const SKIP = new Set([
  'CHANGELOG.md',                    // documenteert historisch de vervangen domeinen
  'scripts/validate-governance.mjs', // bevat de TLD-patronen zelf
]);
const ALLOWED_HOSTS = new Set([
  'json-schema.org', 'devin.ai', 'www.w3.org', 'w3.org', 'ietf.org', 'rfc-editor.org',
  // Infrastructuur-host (geen klantdomein): klikbare GitHub-verwijzingen in docs/index.html
  'github.com',
  // Klantdomein van deze klantkopie (chunli.nl, Nancy Lee Wong) — bestemming bij een toekomstige livegang
  'chunli.nl', 'www.chunli.nl',
  // Externe profel-/abonnementslinks uit de contactsectie van chunli.nl (echte klantcontent, geen placeholders)
  'www.instagram.com', 'instagram.com',
  'www.linkedin.com', 'linkedin.com',
  'substack.com', 'laposta.nl',
  // maps.app.goo.gl (Google Maps-route-link): ".gl" valt buiten de TLD-regex, maar de prefix "maps.app" matcht wel
  'maps.app',
]);
const RESOLVABLE = /(?:[\w-]+\.)+(?:nl|be|de|eu|io|co|dev|app|com|net|org|info|xyz)\b/g;
const files = execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
for (const f of files) {
  if (SKIP.has(f)) continue;
  const hits = new Set(
    (read(f).match(RESOLVABLE) || []).filter((h) => !ALLOWED_HOSTS.has(h))
  );
  if (hits.size)
    fail(`${f}: resolverende domein(en) ${[...hits].join(', ')} — gebruik DNS-neutrale placeholders (.example/.invalid)`);
}
pass('alle domeinverwijzingen zijn DNS-neutraal');

if (errors) { console.error(`\n${errors} governance-fout(en)`); process.exit(1); }
console.log('\nAlle governance-checks geslaagd.');
