// Renderer voor Variant A (statisch/edge, geen client-side JS).
// Rendert UITSLUITEND de publieke whitelist (navigation, cta, pages) uit basis-0/content/pages.json
// en draait de guard vóór elke output — interne keys kunnen nooit meekomen.
import { toPublicDto } from './allowlist.mjs';
import { assertNoInternalLeak } from './guard.mjs';
import { escapeHtml } from './html.mjs';

export { escapeHtml };

const navHtml = (items) =>
  items.map((i) => `<a href="${escapeHtml(i.slug)}">${escapeHtml(i.label)}</a>`).join('\n    ');

// body is platte tekst; alinea's worden gescheiden door een lege regel (\n\n)
const bodyHtml = (body, indent = '  ') =>
  String(body ?? '')
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((par) => `${indent}<p>${escapeHtml(par).replace(/\n/g, '<br>')}</p>`)
    .join('\n');

// Optionele cta-rendering voor sectietypes met optioneel ctaKey (text/list/pricing/faq)
const ctaHtml = (s, cta) => {
  const c = s.ctaKey ? cta[s.ctaKey] : null;
  return c ? `\n  <a class="cta" href="${escapeHtml(c.href)}">${escapeHtml(c.label)}</a>` : '';
};

const renderSection = (s, cta) => {
  switch (s.type) {
    case 'hero': {
      const c = cta[s.ctaKey] ?? cta.primary;
      return `<section class="hero">
  <h1>${escapeHtml(s.heading)}</h1>
  <p>${escapeHtml(s.subheading)}</p>
  <a class="cta" href="${escapeHtml(c.href)}">${escapeHtml(c.label)}</a>
</section>`;
    }
    case 'highlights':
      return `<section class="highlights">
  <h2>${escapeHtml(s.heading)}</h2>
  <ul>
    ${(s.items ?? []).map((i) => `    <li><h3>${escapeHtml(i.title)}</h3><p>${escapeHtml(i.body)}</p></li>`).join('\n')}
  </ul>
</section>`;
    case 'page-header':
      return `<section class="page-header">
  <h1>${escapeHtml(s.heading)}</h1>
  <p>${escapeHtml(s.subheading)}</p>
</section>`;
    case 'text':
      return `<section class="text">
  <h2>${escapeHtml(s.heading)}</h2>
${s.subheading ? `  <p class="subheading">${escapeHtml(s.subheading)}</p>\n` : ''}${bodyHtml(s.body)}${ctaHtml(s, cta)}
</section>`;
    case 'list':
      return `<section class="list">
  <h2>${escapeHtml(s.heading)}</h2>
${bodyHtml(s.body)}
  <ul>
    ${(s.items ?? []).map((i) => `    <li><h3>${escapeHtml(i.title)}</h3><p>${escapeHtml(i.body)}</p></li>`).join('\n')}
  </ul>${ctaHtml(s, cta)}
</section>`;
    case 'pricing':
      return `<section class="pricing">
  <h2>${escapeHtml(s.heading)}</h2>
${bodyHtml(s.body)}
  <ul class="pricing-items">
    ${(s.items ?? []).map((i) => `    <li><h3>${escapeHtml(i.title)}</h3><p>${escapeHtml(i.body)}</p></li>`).join('\n')}
  </ul>${ctaHtml(s, cta)}
</section>`;
    case 'faq':
      return `<section class="faq">
  <h2>${escapeHtml(s.heading)}</h2>
${bodyHtml(s.body)}
  <div class="faq-items">
    ${(s.items ?? []).map((i) => `    <details><summary>${escapeHtml(i.title)}</summary>\n      <p>${escapeHtml(i.body)}</p>\n    </details>`).join('\n')}
  </div>${ctaHtml(s, cta)}
</section>`;
    case 'contact-block':
      return `<section class="contact-block">
  <h2>${escapeHtml(s.heading)}</h2>
${bodyHtml(s.body)}${(s.links ?? []).length ? `
  <ul class="contact-links">
    ${(s.links ?? []).map((l) => `    <li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`).join('\n')}
  </ul>` : ''}
</section>`;
    default:
      throw new Error(`onbekend sectietype "${s?.type}" — erweit in pages.schema.json`);
  }
};

// Rendert één pagina. Retourneert null bij onbekende slug (→ 404).
// noindex: true → <meta name="robots" content="noindex, nofollow"> in de head (staging/preview).
// debug: true → afgeschermd <details>-blok onderaan met bron-JSON (alleen staging, achter auth; noint in productie).
export function renderPage({ source, slug, noindex = false, debug = false }) {
  const dto = toPublicDto(source);
  const page = dto.pages.find((p) => p.slug === slug);
  if (!page) return null;

  const robots = noindex ? '  <meta name="robots" content="noindex, nofollow">\n' : '';
  const sections = page.sections.map((s) => renderSection(s, dto.cta)).join('\n');

  const html = `<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
${robots}  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <link rel="stylesheet" href="/tokens.css">
</head>
<body>
  <header><nav>
    ${navHtml(dto.navigation.header)}
  </nav></header>
  <main>
${sections}
  </main>
  <footer><nav>
    ${navHtml(dto.navigation.footer)}
  </nav></footer>
</body>
</html>
`;

  // Harde blokkade vóór output: bij een lek gooit de guard en retourneert de server 404 / faalt de build.
  assertNoInternalLeak(html, source);

  if (!debug) return html;
  // Debugblok (alleen bereikbaar op non-productie mét auth — zie server.mjs) wordt ná de guard appended.
  return html.replace('</body>', `  <details class="debug"><summary>Debug (alleen staging)</summary><pre>${escapeHtml(JSON.stringify(source, null, 2))}</pre></details>\n</body>`);
}

// Publieke JSON-response (bijv. /api/pages): DTO-only, guard vóór response.
export function renderApiJson(source) {
  const json = JSON.stringify(toPublicDto(source));
  assertNoInternalLeak(json, source);
  return json;
}
