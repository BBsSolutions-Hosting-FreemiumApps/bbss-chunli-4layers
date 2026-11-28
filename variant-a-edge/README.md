# Variant A: Edge / Astro / HTML5

**Status:** `STANDBY` (tenzij anders vermeld in `STATUS.md`)

## Overzicht
Deze variant gebruikte **Astro** of pure **HTML5/CSS/JS** voor een statische, light-weight opzet. De opmaak en structuur zijn gebaseerd op de centrale bron in `basis-0/`.

## Gebruikte bronnen uit Basis 0
- **Tokens:** `basis-0/tokens/tokens.json` (enige bron) → `basis-0/tokens/tokens.css` (gegenereerd artefact — regenereer met `node scripts/generate-tokens-css.mjs`, niet direct bewerken; CSS custom properties voor kleuren, fonts, spacing, etc.)
- **Content:** `basis-0/content/pages.json` (structuur en teksten voor alle pagina's; elke `navigation`-slug verwijst naar een bestaande pagina in `pages[]`). Valideer bij elke sync tegen `basis-0/content/pages.schema.json` — daar staan de toegestane `sections[].type`-waarden en verplichte velden.

## Werkwijze
1. **Synchronisatie:** Haal altijd de nieuwste versie van `tokens.json`/`tokens.css` en `pages.json` op voordat je wijzigingen doorvoert.
2. **Lokale ontwikkeling:** Draai Astro of een statische server (bijv. `npx astro dev` of `npx serve`).
3. **Testen:** Controleer op desktop/mobiel: layout, links, formulieren en console-fouten.
4. **Deploy:** Na goedkeuring wordt de build gepusht naar `https://a.klantnaam.example` (preview-placeholder, DNS-neutraal) met `X-Robots-Tag: noindex, nofollow` op de preview-omgeving.
5. **Live-wissel (status altijd vóór DNS):** bij een wissel naar deze variant eerst `STATUS.md` bijwerken in één statuscommit — oude variant op `STANDBY` én deze variant op `LIVE`, atomair — en pas daarna DNS/routing muteren; daarna verificatie op live en rollback (DNS én status terug) bij falen. Zie het wissel-overzicht in `STATUS.md`.

## Preview & debug (publieke pagina's)
- Render uitsluitend de whitelist `navigation`, `cta` en `pages` uit `basis-0/content/pages.json`; elke andere top-level key met `"visibility": "internal"` (zoals `meta`) wordt **nooit** meegerenderd — in geen enkele payload (HTML, clientbundles, API-responses, sourcemaps). `visibility: internal` is een classificatieveld; de whitelist is de afdwinging. Zie `basis-0/content/README.md`.
- Geen ruwe bron-, meta- of debug-JSON in de zichtbare pagina. Debug-info (bijv. via `?debug=1`) alleen op staging (`noindex`, achter authenticatie), in een ingeklapt `<details>`-blok onderaan de pagina — nooit prominent, nooit op live; op de live-omgeving is debug volledig uit en wordt `?debug=1` genegeerd of geeft 404.

## Standaardopzet
- **Framework:** Astro (statisch) of pure HTML5/CSS/JS
- **Stijlen:** Gebaseerd op `tokens.css` (geen hardcoded waarden)
- **Content:** Dynamisch gegenereerd uit `pages.json`
- **Hosting:** Cloudflare Pages (Edge)
