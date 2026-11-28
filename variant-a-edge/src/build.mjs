#!/usr/bin/env node
// Bouwt statische HTML naar dist/ (preview/staging-build: noindex via meta én _headers).
// De guard draait per pagina vóór schrijven — bij een intern lek faalt de build (exit 1).
//
//   node src/build.mjs              → variant-a-edge/dist/
//   node src/build.mjs --out <dir>  → andere output-map (handig voor tests/CI)
import { mkdirSync, readFileSync, writeFileSync, rmSync, copyFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toPublicDto } from './allowlist.mjs';
import { renderPage } from './render.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, '../../basis-0/content/pages.json');
const tokensCssPath = join(here, '../../basis-0/tokens/tokens.css');

export function build({ outDir, sourcePath: src = sourcePath } = {}) {
  const source = JSON.parse(readFileSync(src, 'utf8'));
  const dto = toPublicDto(source); // fail-fast als de whitelist geschonden is
  const out = outDir ?? join(here, '..', 'dist');

  rmSync(out, { recursive: true, force: true });
  for (const page of dto.pages) {
    const html = renderPage({ source, slug: page.slug, noindex: true, debug: false });
    const dir = join(out, page.slug === '/' ? '' : page.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), html);
  }
  copyFileSync(tokensCssPath, join(out, 'tokens.css'));
  // Preview-deploy (bijv. Cloudflare Pages): noindex op élke response, ook 404's/assets
  writeFileSync(join(out, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
  return { pages: dto.pages.length, out };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outIdx = process.argv.indexOf('--out');
  const { pages, out } = build(outIdx !== -1 ? { outDir: process.argv[outIdx + 1] } : {});
  console.log(`ok    ${pages} pagina's gebouwd naar ${out} (noindex actief voor preview)`);
}
