# bbss-chunli-4layers

Klantkopie van de agency-starter-4layers-template voor chunli.nl (Nancy Lee Wong, Traditionele Chinese Geneeskunst): Basis 0 gevuld met de chunli-content, Variant A (statisch) als preview. Er is altijd maximaal 1 variant live; de huidige live-site op chunli.nl (bestaande WordPress) blijft tijdens deze pilot onaangetast.

## Aanlooproute
- `AGENTS.md` — vaste workflow- en governanceregels; lees dit eerst (inclusief het goedkeurings- en rollbackpad).
- `STATUS.md` — huidige live-status: machine-leesbare frontmatter, statustabel en het canonieke wissel-overzicht (status altijd vóór DNS).
- `CHANGELOG.md` — log van wijzigingen, sync-status en live-wissels (incl. checkboxsemantiek).
- `basis-0/` — bron van waarheid: `tokens/tokens.json` (enige bron; `tokens.css` is gegenereerd), `content/pages.json` + `pages.schema.json`, `content/README.md` (renderer-contract), `figma/`.
- `variant-a-edge/`, `variant-b-wordpress/`, `variant-c-app/` — de drie varianten (hooguit één `LIVE`, de rest `STANDBY` op staging/preview).
- `.github/` — CI-gate (`workflows/validate.yml`), `CODEOWNERS` en de PR-template; `scripts/` bevat de validators en de tokens-generator (`generate-tokens-css.mjs`, incl. `--check` voor CI).
- `docs/` — statische documentatie-overzichtspagina (`docs/index.html`, `noindex, nofollow`). GitHub Pages staat voor deze repo uit; publicatie volgt pas na een expliciet preview-besluit (zie STATUS.md).

## Klantkopie-notities
- Overgenomen van agency-starter-4layers (main, commit f8318001) op 28-11-2026 als pilot voor het uittesten van de template op een echte website.
- CODEOWNERS-eigenaar (approver): @BenjaminSmitBBsS.
- Live-domein: www.chunli.nl (bestemming bij een toekomstige livegang van een variant); nu `live_variant: none`.
- Preview-doel Variant A: nog te bepalen (besloten preview); tot die tijd staan DNS-neutrale placeholders in STATUS.md.
- Bronmateriaal voor de Basis 0-vulling: de fase-2-bron in bbss-chunli-template (alleen-lezen) en de live site.
