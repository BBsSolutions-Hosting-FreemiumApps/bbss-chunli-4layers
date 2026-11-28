# Agency Workflow: 1 Basis + 3 Varianten (1 Live)

Werk bij elk project volgens onderstaande vaste structuur en synchronisatieregels. Wijzig nooit zomaar meerdere versies door elkaar zonder de bron (Basis 0) bij te werken.

## 1. Projectstructuur (4 lagen, maximaal 1 live)
- **Basis 0 (Bron — Nooit direct live):** Centrale ontwerp- en contentbron (Figma-tokens in `tokens.json` — de enige bewerkbare bron; `tokens.css` wordt hieruit gegenereerd — kernteksten en renderregels in `content/README.md`, structuur en `STATUS.md`).
- **Variant A (Edge / Statisch):** Pure HTML5/CSS/JS of Astro (zonder onnodige client-side JS).
- **Variant B (CMS):** WordPress (CrocoBuilder of Elementor + Crocoblock).
- **Variant C (App / Alternatief CMS):** Next.js of alternatieve headless CMS-opzet (bijv. Sanity + Astro).

**Live-regel (harde regel):** Er is altijd **maximaal één** variant (A, B of C) `LIVE` op het live hoofddomein — nooit twee tegelijk. De overige varianten draaien uitsluitend op staging/preview-omgevingen of branches en staan op `STANDBY`. Bij een wissel geldt altijd de canonieke volgorde (status vóór DNS): werk eerst `STATUS.md` bij in één statuscommit — de oude `LIVE`-variant op `STANDBY` én de nieuwe variant op `LIVE`, atomair — en muteer pas daarna de DNS/routing.

---

## 2. Verplichte werkwijze bij elke taak

### Stap 1: Controleer eerst `STATUS.md`
Lees vóór elke wijziging welke variant momenteel `LIVE` is en welke op `STANDBY` staan. Pas nooit ongevraagd de live-omgeving aan zonder duidelijke opdracht.

### Stap 2: Wijzig altijd eerst in Basis 0
- Gaat het om design tokens (kleuren, fonts, spacing), structuur of algemene teksten? Pas dit **eerst** aan in **Basis 0**.
- Voeg één korte regel toe aan `CHANGELOG.md` met datum, wat er is gewijzigd en waarom.

### Stap 3: Synchroniseer gericht naar de gevraagde variant(en)
- **Code-varianten (A en C):** Werk `tokens.json` bij (enige bron — regenereer `tokens.css` daarna met `node scripts/generate-tokens-css.mjs`; CI controleert de sync met `--check`) en gedeelde componenten in de bijbehorende map of Git-branch (`variant-a`, `variant-c`). Houd HTML semantisch en CSS gebaseerd op gedeelde variabelen. **Map vs. branch:** in deze template leven de varianten als mappen in deze repo; in de klantkopie mogen varianten A en C ook als aparte branches (`variant-a`, `variant-c`) worden bijgehouden — `STATUS.md` en `CHANGELOG.md` op `main` blijven daarbij de enige gezaghebbende bron.
- **WordPress-variant (B):** Pas alleen de betrokken globale stijlen, templates of secties aan op staging/kopie (via CrocoBuilder / Elementor / MCP-workflow met goedkeuring vooraf). Bouw nooit onnodig de hele site opnieuw op.

### Stap 4: Test op staging vóór live-wissel
- Controleer na elke sync: desktop/mobiel layout, links, formulieren en console/build-fouten op de staging-URL.
- Bij een verzoek om van live-variant te wisselen: werk `STATUS.md` bij in één statuscommit — de oude variant op `STANDBY` én de nieuwe op `LIVE` (frontmatter én tabel), atomair en altijd vóór de DNS/routing-mutatie — met daarna verificatie op live en rollback (DNS én status terug naar `rollback_target`) bij falen. Zie het wissel-overzicht in `STATUS.md`.
- **Goedkeuringspad:** elke live-wissel of DNS-mutatie vereist voorafgaande goedkeuring van de **benoemde approver** — in de klantkopie de projecteigenaar/opdrachtgever of een daarvoor aangestelde beheerder; in de template is nog niemand benoemd (`approved_by: null`). Leg goedkeuring vast in `STATUS.md` (`last_switch.approved_by` + `approval_ref`) én in de wissel-entry in `CHANGELOG.md` (vóór-/nástatus, artefact, approver, routecontrole, rollbackdoel). Zonder vastgelegde goedkeuring geen DNS-mutatie.

### Stap 5: Preview- en publicatiecheck (bij elke deploy naar een publieke URL)
- Publieke previewpagina's tonen **nooit** ruwe bron-, meta- of debug-JSON prominent in de zichtbare pagina. Renderer-contract: uitsluitend de whitelist `navigation`, `cta` en `pages` uit `basis-0/content/pages.json` wordt gerenderd; elke andere top-level key is verplicht `"visibility": "internal"` en wordt nooit meegerenderd (ook niet in HTML, clientbundles, API-responses of sourcemaps). Zie `basis-0/content/README.md` en `pages.schema.json`.
- Technische broninfo (debug-dumps, source-JSON) uitsluitend via een afgeschermde debugweergave (bijv. `?debug=1`) op staging — altijd `noindex` én achter authenticatie (bijv. HTTP basic auth) — in een ingeklapt `<details>`-blok onderaan de pagina; nooit in de hoofdcontent en nooit op de live-omgeving, waar debug volledig uitstaat en `?debug=1` wordt genegeerd of een 404 geeft.
- Elke staging/preview-URL krijgt `noindex, nofollow` (via `<meta name="robots">` of `X-Robots-Tag`), zodat bron- en debugpagina's niet indexeerbaar zijn.

---

## 3. Strikte regels voor de AI-agent
1. **Één bron van waarheid:** Behandel Basis 0 altijd als leidend; voorkom losse hardcoded waarden in varianten als daar een token voor bestaat.
2. **Geen stille hotfixes:** Wordt er toch een snelle fix in een variant gedaan, meld dit direct en zet de aanpassing terug in Basis 0 + `CHANGELOG.md`.
3. **Geen onnodig dubbelwerk:** Werk standby-varianten alleen bij wanneer daarom gevraagd wordt of wanneer een geplande sync plaatsvindt.
4. **Duidelijke rapportage:** Sluit elke wijziging af met:
   - Welke laag is aangepast (`Basis 0`, `Variant A`, `B` of `C`)
   - Welke bestanden/onderdelen zijn gewijzigd
   - Of de `LIVE`-variant nog synchroon loopt met `Basis 0`
   - Of publieke previewpagina's vrij zijn van ruwe bron-, meta- of debug-JSON
5. **Geen bron- of debuginfo op publieke pagina's:** Renderers (Variant A, B en C) gebruiken uitsluitend de publieke whitelist `navigation`, `cta` en `pages` uit `basis-0/content/pages.json`; elke andere top-level key met `"visibility": "internal"` (in `pages.json`, `tokens.json` en toekomstige bronbestanden) wordt nooit gerenderd. `visibility: internal` is een classificatieveld — de afdwinging zit in de whitelist, niet in het label. Debug/source-dumps alleen via `?debug=1` op een `noindex`-stagingpagina achter authenticatie, in een ingeklapt `<details>`-blok onderaan — nooit prominent, nooit op live; op de live-omgeving is debug volledig uit en wordt `?debug=1` genegeerd of geeft 404.
6. **Preview = noindex:** Elke staging/preview-omgeving staat op `noindex, nofollow`. Controleer dit vóór elke deploy van een publieke preview-URL.
7. **Template blijft neutraal:** De starter-template bevat geen klantspecifieke testdata (geen echte klantnamen, domeinen, GitHub-organisaties of een vooraf ingestelde `LIVE`-variant). Placeholders zoals `[Klantnaam]` worden pas in de klantkopie ingevuld, nooit in de template zelf. Domeinplaceholders zijn altijd DNS-neutraal (`.example`/`.invalid`) zodat ze nooit resolveren.

---

## 4. Afdwinging (CI, CODEOWNERS, PR-gate)
De regels hierboven worden niet alleen door discipline afgedwongen, maar ook door tooling:
- **CI:** `.github/workflows/validate.yml` faalt op JSON-parsefouten, `pages.json` die niet aan `pages.schema.json` voldoet, navigatie zonder pagina in `pages[]`, tokens-drift tussen `tokens.json` en `tokens.css`, meer dan één `LIVE`-variant of frontmatter/tabel-drift in `STATUS.md`, hoofddomein als actieve URL bij een `STANDBY`-variant, en resolverende domeinplaceholders. De checks draaien dependency-vrij via `scripts/validate-content.mjs` en `scripts/validate-governance.mjs` (ook lokaal te draaien).
- **CODEOWNERS:** `.github/CODEOWNERS` wijst owners toe voor `basis-0/`, de governance-docs, `.github/` en `scripts/` — combineer met branch protection op `main` (required reviews + required check `Validate`).
- **PR-gate:** `.github/pull_request_template.md` is de verplichte checklist per PR, inclusief het goedkeurings- en rollbackpad bij live-wissels (Stap 4).
