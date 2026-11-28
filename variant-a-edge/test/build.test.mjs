// Build-smoke: statische preview-output naar temp-dir — noindex in élke pagina + _headers, guard al in build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../src/build.mjs';

test('build genereert per pagina index.html met noindex meta, plus _headers en tokens.css', () => {
  const out = join(tmpdir(), `variant-a-build-${process.pid}`);
  try {
    const { pages } = build({ outDir: out });
    assert.equal(pages, 6);
    for (const slug of ['/', '/testimonials', '/masterclass-stress-verminderen', '/retraite-oost-onmoet-west', '/stage-bij-chunli', '/disclaimer-en-annulering']) {
      const f = join(out, slug === '/' ? 'index.html' : `${slug}/index.html`);
      assert.ok(existsSync(f), `${f} ontbreekt`);
      const html = readFileSync(f, 'utf8');
      assert.ok(html.includes('<meta name="robots" content="noindex, nofollow">'), `${slug}: noindex meta ontbreekt`);
      assert.ok(!html.includes('"visibility"'), `${slug}: visibility-marker lekt`);
    }
    assert.ok(readFileSync(join(out, '_headers'), 'utf8').includes('X-Robots-Tag: noindex, nofollow'));
    assert.ok(existsSync(join(out, 'tokens.css')));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
