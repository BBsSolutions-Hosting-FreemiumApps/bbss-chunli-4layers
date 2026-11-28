# Variant C: Next.js / App

**Status:** `STANDBY` (tenzij anders vermeld in `STATUS.md`)

## Overzicht
Deze variant gebruikte **Next.js** (of een alternatieve headless CMS-opzet zoals Sanity + Astro) voor een dynamische, app-achtige ervaring. De opmaak en content zijn gekoppeld aan de centrale bron in `basis-0/`.

## Gebruikte bronnen uit Basis 0
- **Tokens:** `basis-0/tokens/tokens.json` (enige bron) → `tokens.css` (gegenereerd artefact — regenereer met `node scripts/generate-tokens-css.mjs`, niet direct bewerken) of een Next.js-compatibele vertaling (bijv. via `globals.css` of een design-system module).
- **Content:** `basis-0/content/pages.json` (als databron voor dynamische pagina's; elke `navigation`-slug verwijst naar een bestaande pagina in `pages[]`). Valideer bij elke sync tegen `basis-0/content/pages.schema.json` — daar staan de toegestane `sections[].type`-waarden en verplichte velden.

## Werkwijze
1. **Synchronisatie:** Haal altijd de nieuwste versie van `tokens.json`/`tokens.css` en `pages.json` op voordat je wijzigingen doorvoert.
2. **Lokale ontwikkeling:** Draai Next.js (`npm run dev` of `next dev`).
3. **Testen:** Controleer op desktop/mobiel: layout, links, formulieren, console-fouten en build-fouten.
4. **Deploy:** Na goedkeuring wordt de app gepusht naar `https://c.klantnaam.example` (preview-placeholder, DNS-neutraal) met `X-Robots-Tag: noindex, nofollow` op de preview-omgeving.
5. **Live-wissel (status altijd vóór DNS):** bij een wissel naar deze variant eerst `STATUS.md` bijwerken in één statuscommit — oude variant op `STANDBY` én deze variant op `LIVE`, atomair — en pas daarna DNS/routing muteren; daarna verificatie op live en rollback (DNS én status terug) bij falen. Zie het wissel-overzicht in `STATUS.md`.

## Preview & debug (publieke pagina's)
- Render uitsluitend de whitelist `navigation`, `cta` en `pages` uit `basis-0/content/pages.json`; elke andere top-level key met `"visibility": "internal"` (zoals `meta`) wordt **nooit** meegerenderd — in geen enkele payload (HTML, clientbundles, RSC-data, API-responses, sourcemaps). `visibility: internal` is een classificatieveld; de whitelist is de afdwinging. Zie `basis-0/content/README.md`.
- Geen ruwe bron-, meta- of debug-JSON in de zichtbare pagina (ook niet via API-routes in de page body). Debug-info (bijv. via `?debug=1`) alleen op staging (`noindex`, achter authenticatie), in een ingeklapt `<details>`-blok onderaan de pagina — nooit prominent, nooit op live; op de live-omgeving is debug volledig uit en wordt `?debug=1` genegeerd of geeft 404.

## Standaardopzet
- **Framework:** Next.js (App Router)
- **Stijlen:** Gebaseerd op `tokens.css` (geimporteerd in `globals.css`)
- **Content:** Dynamisch gegenereerd uit `pages.json` (bijv. via API-routes of directe imports)
- **Hosting:** Vercel (Edge)
