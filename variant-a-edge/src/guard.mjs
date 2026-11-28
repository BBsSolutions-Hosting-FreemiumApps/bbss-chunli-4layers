// Harde blokkade vóór elke response/build: als interne bron-data in de output zit, gooit de guard
// en wordt de response geblokkeerd (server → 404, build → exit 1). Geen visueel verbergen, maar weigeren.
import { internalTopLevelKeys } from './allowlist.mjs';
import { escapeHtml } from './html.mjs';

// Controleert een publieke payload (HTML of JSON-string) op lekken van interne bron-data.
// Checkt zowel de ruwe als de HTML-geëscapete vorm (anders is escaping te omzeilen).
// Gooit een Error bij elk lek.
export function assertNoInternalLeak(output, source) {
  const problems = [];
  const forms = [output, escapeHtml(output)];

  // 1. Het classificatieveld zelf mag nooit als marker in output voorkomen
  if (forms.some((f) => f.includes('"visibility"'))) problems.push('output bevat "visibility"-marker');

  for (const key of internalTopLevelKeys(source)) {
    // 2. Interne key als JSON-sleutel (bijv. "meta":) mag niet voorkomen
    if (forms.some((f) => f.includes(`"${key}":`))) problems.push(`interne key "${key}" komt als JSON-sleutel voor`);
    // 3. De geserialiseerde interne key (bijv. hele meta-object) mag niet alszodanig lekken
    const serialized = JSON.stringify(source[key]);
    if (serialized.length > 2 && forms.some((f) => f.includes(serialized) || f.includes(escapeHtml(serialized))))
      problems.push(`interne key "${key}" lekt als geserialiseerde JSON`);
  }

  if (problems.length) throw new Error(`INTERNAL LEAK geblokkeerd: ${problems.join('; ')}`);
}
