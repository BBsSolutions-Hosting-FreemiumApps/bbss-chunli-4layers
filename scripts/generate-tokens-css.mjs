#!/usr/bin/env node
// Genereert basis-0/tokens/tokens.css uit basis-0/tokens/tokens.json (enige bron).
// tokens.css is een gegenereerd artefact — bewerk nooit direct, maar run dit script.
//
// Gebruik:
//   node scripts/generate-tokens-css.mjs          schrijf tokens.css opnieuw
//   node scripts/generate-tokens-css.mjs --check  faalt (exit 1) als tokens.css niet actueel is
//
// Dependency-vrij: node scripts/generate-tokens-css.mjs --check
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jsonPath = join(root, 'basis-0/tokens/tokens.json');
const cssPath = join(root, 'basis-0/tokens/tokens.css');

const tokens = JSON.parse(readFileSync(jsonPath, 'utf8'));

// camelCase/PascalCase naar kebab-case (textMuted -> text-muted, containerMax -> container-max)
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// Vaste sectievolgorde: [groep in tokens.json, css-prefix, sectiecommentaar].
// Bij 'typography' is de prefix leeg: fontSize.sm -> --font-size-sm, fontSans -> --font-sans.
const SECTIONS = [
  ['color', 'color', 'Kleuren'],
  ['typography', '', 'Typografie'],
  ['spacing', 'space', 'Spacing & Layout'],
  ['radius', 'radius', 'Borders & Radius'],
  ['shadow', 'shadow', 'Shadows & Z-index'],
  ['zIndex', 'z', 'Shadows & Z-index'],
];

// Uitzondering op de prefixregel: containerMax is een layout-breedte, geen spacing-stap.
const NAME_EXCEPTIONS = { 'spacing.containerMax': 'container-max' };

const varLines = [];
let lastComment = null;

const emit = (group, prefix, key, value) => {
  const name = NAME_EXCEPTIONS[`${group}.${key}`] ?? (prefix ? `${prefix}-${kebab(key)}` : kebab(key));
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) emit(group, name, k, v);
  } else {
    varLines.push(`  --${name}: ${String(value).trim()};`);
  }
};

for (const [group, prefix, comment] of SECTIONS) {
  if (!(group in tokens)) {
    console.error(`FAIL  groep "${group}" ontbreekt in tokens.json`);
    process.exit(1);
  }
  if (comment !== lastComment) {
    if (lastComment !== null) varLines.push('');
    varLines.push(`  /* ${comment} */`);
    lastComment = comment;
  }
  for (const [k, v] of Object.entries(tokens[group])) emit(group, prefix, k, v);
}

const header = [
  '/* Basis 0 — Design Tokens (Gegenereerd artefact)',
  ' * GEGENEREERD UIT tokens.json — NIET DIRECT BEWERKEN.',
  ' * Wijzig kleuren, typografie, spacing en radius eerst in',
  ' * basis-0/tokens/tokens.json (enige bron) en genereer/synchroniseer',
  ' * dit bestand daarna opnieuw; sync vervolgens gericht naar de actieve variant.',
  ' */',
  '',
  ':root {',
];

const existing = readFileSync(cssPath, 'utf8');
const eol = existing.includes('\r\n') ? '\r\n' : '\n';
const output = [...header, ...varLines, '}', ''].join(eol);

if (process.argv.includes('--check')) {
  if (output === existing) {
    console.log('ok    tokens.css is actueel (synchroon met tokens.json)');
  } else {
    console.error('FAIL  tokens.css is niet actueel — run: node scripts/generate-tokens-css.mjs');
    process.exit(1);
  }
} else {
  writeFileSync(cssPath, output);
  console.log('ok    tokens.css gegenereerd uit tokens.json');
}
