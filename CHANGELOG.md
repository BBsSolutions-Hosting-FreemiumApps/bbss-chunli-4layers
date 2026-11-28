# Changelog — Basis 0

Alle structurele, visuele en tekstuele wijzigingen worden eerst in `basis-0/` doorgevoerd en hier vastgelegd voordat varianten worden bijgewerkt.

## Conventies voor entries en checkboxes
- Elke entry heeft een **datum**, een **auteur** (mens of agent) en een **reden**. Live-wissels registreren bovendien: vóór-/nástatus, artefact (deploy-commit), approver, routecontrole en rollbackdoel.
- **Sync-checkboxsemantiek:** `[ ]` = sync/test voor die variant is nog niet uitgevoerd; `[x]` = uitgevoerd, met vermelding van het type (`bronwijziging`, `documentatie-sync`, `staging-geverifieerd`, `live-deployed`). Wie de wijziging doorvoert, vinkt af — met verwijzing naar de commit of PR waar dat vastligt.
- Een open `[ ]`-vinkje bij een variant **blokkeert** een live-wissel naar die variant totdat de sync is uitgevoerd en afgevinkt (zie het wissel-overzicht in `STATUS.md`, stap 1).

## [2026-11-28] - Ronde 2: Basis 0-vulling met chunli-content en gecoördineerde renderer-uitbreiding
### reden
- Vervolg op de klantkopie (Ronde 1): de pilot toont aan dat de template een echte bestaande website (chunli.nl, zes pagina's) structureel kan opnemen in Basis 0 en dat Variant A daaruit een werkende statische site bouwt. De vulling en de contract-uitbreiding zijn bewust in één gecoördineerde PR doorgevoerd: schema, validators, allowlist en renderer zijn samen uitgebreid, zodat er geen tussenstand met een rood contract ontstaat.

### Toegevoegd
- `basis-0/content/pages.json`: volledig gevuld met chunli-content (zes pagina's: home met veertien secties incl. contactblok met links, testimonials met negen citaten, masterclass, retraite, stage en disclaimer; navigatie header/footer; cta's op `mailto:`).
- `basis-0/content/pages.schema.json`: sectietype-enum uitgebreid met `text`, `list`, `pricing` en `faq` (if/then-blokken met verplichte velden per type); nieuw optioneel veld `links` (items `{label, href}` met href-patroon `^(/|https?://|mailto:|tel:)`) voor en gerenderd in `contact-block`; `cta.href` beperkt tot `^(/|mailto:|tel:)` — externe URL's horen in `links`, niet in cta's.
- `basis-0/tokens/tokens.json` + `tokens.css`: chunli-palet (primary `#008181`, accent `#64c6c2`, Roboto + Roboto Slab als typografie); `tokens.css` opnieuw gegenereerd met `scripts/generate-tokens-css.mjs`.
- `scripts/validate-content.mjs`: required-map en `allowedSectionKeys` uitgebreid (`links`); links-itemvalidatie (`label` + `href`-patroon) en een `cta.href`-patrooncheck toegevoegd.
- `scripts/validate-governance.mjs`: de externe hosts uit de echte contactlinks van chunli.nl (`www.instagram.com`, `www.linkedin.com`, `substack.com`, `laposta.nl` en de `maps.app`-prefix van de Google Maps-kortlink) zijn met toelichting op `ALLOWED_HOSTS` gezet — echte klantcontent, geen placeholders.
- `variant-a-edge/src/allowlist.mjs` en `src/render.mjs`: nieuwe sectietypes `text`/`list`/`pricing`/`faq` (body als alinea's gesplitst op lege regels, faq als `details`/`summary` zonder client-side JS), optionele `ctaKey`-rendering voor die types, en `links` als anchors binnen `contact-block`.
- `variant-a-edge/test/build.test.mjs`: build-smoke aangepast aan de zes chunli-pagina's; `variant-a-edge/test/server.test.mjs`: staging-authtest gebruikt de chunli-slug `/testimonials`.
- `basis-0/content/README.md`: sectietype-tabel uitgebreid met de nieuwe types (verplichte én optionele velden) plus notities over `links`, het cta-href-patroon en body-alinea's.

### Governance-check
- Nav↔pages-invariant: elke navigatie-slug verwijst naar een bestaande pagina. De huidige live-site chunli.nl wordt niet aangeraakt; geen live-wissel (`live_variant: none`, alle varianten `STANDBY` op DNS-neutrale preview-placeholders).
- Het klantdomein en de externe contactlink-hosts zijn bewust op de host-allowlist gezet; alle overige domeinverwijzingen blijven DNS-neutraal. Navigatie-anchors (#...) worden niet ondersteund door de nav-invariant en zijn daarom niet gebruikt (template-bevinding voor `agency-starter-4layers`).

### Sync-status naar varianten
- [x] Variant A (Edge / Astro) — renderer, allowlist en tests gesynchroniseerd met de Basis 0-uitbreiding (bronwijziging via deze PR; lokale suite groen: validate-content, tokens --check, 19 node-tests incl. build-smoke, validate-governance)
- [ ] Variant B (WordPress)
- [ ] Variant C (Next.js / App)

## [2026-11-28] - Klantkopie aangemaakt: chunli-pilot (Ronde 1)
### reden
- Pilot op verzoek van Ben (BBs Solutions): de agency-starter-4layers-template uittesten op een echte bestaande website (chunli.nl) door Basis 0 te vullen en Variant A als statische preview te bouwen. De huidige live-site chunli.nl (bestaande WordPress) wordt niet aangeraakt; geen live-wissel (`live_variant: none`).

### Toegevoegd
- Volledige klantkopie overgenomen van `agency-starter-4layers` (main, commit f8318001): Basis 0, drie varianten, scripts, CI-gate en documentatie.
- Klantkopie-instellingen: CODEOWNERS-eigenaar `@BenjaminSmitBBsS`; `STATUS.md` gevuld met projectgegevens (Chunli, Nancy Lee Wong) met `www.chunli.nl` als bestemming en DNS-neutrale preview-placeholders; `README.md` en `docs/index.html` op klantkopie gebracht.
- `scripts/validate-governance.mjs`: klantdomein `chunli.nl`/`www.chunli.nl` toegevoegd aan `ALLOWED_HOSTS` (echt klantdomein van deze klantkopie, geen placeholder nodig).

### Governance-check
- `basis-0/content/pages.json` en `basis-0/tokens/tokens.json` bevatten nog de template-placeholders; de vulling met de chunli-content (inclusief schema-uitbreiding voor de sectietypes) volgt in de volgende ronde via PR.
- Geen live-wissel; `STATUS.md`: `live_variant: none`, alle varianten `STANDBY` op DNS-neutrale preview-placeholders.

### Sync-status naar varianten
- [ ] Variant A (Edge / Astro) — Basis 0-vulling en statische preview volgen in de volgende ronde
- [ ] Variant B (WordPress)
- [ ] Variant C (Next.js / App)

## [2026-11-28] - Initiële setup
### Toegevoegd
- Template-repository `agency-starter-4layers` aangemaakt als neutrale private template (zonder klantspecifieke data).
- `AGENTS.md` en `STATUS.md` toegevoegd; in de template staat nog geen variant `LIVE` (de 1-Live-regel is van kracht).

### Sync-status naar varianten
- [ ] Variant A (Edge / Astro)
- [ ] Variant B (WordPress)
- [ ] Variant C (Next.js / App)

## [2026-11-28] - Starter-bestanden voor varianten
### Toegevoegd
- `variant-a-edge/README.md` met uitleg over de Edge/Astro/HTML5-variant en koppeling met `basis-0/tokens/tokens.css` en `basis-0/content/pages.json`.
- `variant-b-wordpress/README.md` met uitleg over de WordPress + CrocoBuilder-variant en werkafspraak voor synchronisatie via staging.
- `variant-c-app/README.md` met uitleg over de Next.js/App-variant en overdracht van tokens/content uit `basis-0/`.

## [2026-11-28] - Preview-governance, neutraliteit en governance aangescherpt
### Gewijzigd
- `AGENTS.md`: governance aangescherpt met behoud van de 1-Live-regel (maximaal 1 variant `LIVE`; bij een wissel eerst `STATUS.md` bijwerken en de oude variant direct op `STANDBY`). Nieuwe Stap 5 (preview- en publicatiecheck) en regels 5-7: publieke pagina's tonen nooit ruwe bron-, meta- of debug-JSON; preview/staging altijd `noindex`; template blijft neutraal zonder klantspecifieke testdata.
- `STATUS.md`: neutraal gemaakt — placeholders in plaats van een vooraf ingestelde `LIVE`-variant en geen klantspecifieke syncdata.
- `basis-0/content/pages.json` en `basis-0/tokens/tokens.json`: `meta`-blok gemarkeerd met `"visibility": "internal"` als intern classificatieveld — afdwinging dat interne keys nooit op publieke pagina's worden gerenderd gebeurt via de whitelist-renderregels (zie `basis-0/content/README.md`), niet via het label zelf; domeinplaceholder neutraal gemaakt.
- `basis-0/content/README.md` (nieuw): renderregels voor varianten — alleen publieke content renderen, debug-JSON uitsluitend via `?debug=1` op `noindex`-staging in een ingeklapt `<details>`-blok onderaan.
- `variant-a-edge/README.md`, `variant-b-wordpress/README.md`, `variant-c-app/README.md`: preview- en debugregels toegevoegd (geen bron-/debug-JSON op publieke pagina's, preview `noindex`); `variant-b` is in de template niet langer standaard `LIVE`.

### Sync-status naar varianten
- [x] Preview-/debugregels gedocumenteerd in de README's van Variant A, B en C (documentatie-sync)

## [2026-11-28] - Preview-/debugregel Variant B gelijkgetrokken met A en C
### Gewijzigd
- `variant-b-wordpress/README.md`: debugregel expliciet gemaakt — debug-info (bijv. via `?debug=1`) alleen op `noindex`-staging in een ingeklapt `<details>`-blok onderaan de pagina, nooit prominent, nooit op live. Aansluiting bij de bronregel in `basis-0/content/README.md` en de README's van Variant A en C.

### Sync-status naar varianten
- [x] Preview-/debugregel in Variant B gelijkgetrokken met Variant A en C (documentatie-sync)

## [2026-11-28] - Ronde 1 audit-fixes: wisselvolgorde, brondata en placeholders
### Gewijzigd
- **Live-wisselvolgorde op één lijn** in `AGENTS.md`, `STATUS.md` en de drie variant-README's: statuswijziging (oude variant op `STANDBY` + nieuwe op `LIVE`) atomair in één statuscommit, altijd vóór de DNS-mutatie, gevolgd door verificatie op live en rollback (DNS én status terug) bij falen. Hiermee is het dubbel-`LIVE`-window uit `STATUS.md` en `variant-b/README.md` gesloten.
- `basis-0/content/pages.json`: ontbrekende pagina's `/over-ons` en `/privacy` toegevoegd aan `pages[]`, zodat de `navigation`-links (header/footer) niet langer naar gegarandeerde 404's wijzen. `basis-0/content/README.md` legt de nav↔`pages[]`-consistentie vast als renderregel.
- **Tokens-bronverhouding vastgelegd:** `basis-0/tokens/tokens.json` is de enige bewerkbare bron (meta-veld `generates`); `tokens.css` is gemarkeerd als gegenereerd artefact ("niet direct bewerken"). Verwijzingen bijgewerkt in `AGENTS.md`, `basis-0/figma/README.md` en de README's van Variant A, B en C.
- **DNS-neutrale placeholders:** alle resolverende placeholder-domeinen (`klantnaam.nl`, `a-klantnaam.pages.dev`, `app-klantnaam.vercel.app`, `staging.klantnaam.nl`) vervangen door `.example`-placeholders in `STATUS.md` en de variant-README's; `AGENTS.md` regel 7 en `content/README.md` schrijven DNS-neutrale placeholders nu voor.
- `STATUS.md` en `variant-b-wordpress/README.md`: het live-hoofddomein is gelabeld als *bestemming* bij livegang — niet als actieve status van de `STANDBY`-variant B, die nu een eigen staging-placeholder heeft.

### Sync-status naar varianten
- [x] Documentatie-sync in README's van Variant A, B en C (wisselvolgorde, placeholders, tokens-verwijzing)

## [2026-11-28] - Ronde 2 audit-fixes: machine-status, goedkeuring, schema en rendercontract
### Toegevoegd
- `STATUS.md`: machine-leesbare YAML-frontmatter (`schema_version`, `live_variant: none`, `variants.a/b/c` met `status`, `preview_url`, `basis0_commit`, `deploy_commit`, `test_status`, en `last_switch` met `date`/`from`/`to`/`approved_by`/`approval_ref`/`rollback_target`). Invarianten gedocumenteerd: `live_variant` maximaal één variant, frontmatter en tabel synchroon in één statuscommit.
- `basis-0/content/pages.schema.json` (nieuw): JSON Schema (draft 2020-12) voor `pages.json` met de whitelist (`navigation`, `cta`, `pages`), verplichte `visibility: internal` op alle overige top-level keys, de `sections[].type`-enum (`hero`, `highlights`, `page-header`, `contact-block`) en verplichte velden per type. `$schema`-verwijzing toegevoegd in `pages.json`.
- `CHANGELOG.md`: conventies-blok voor entries (datum/auteur/reden; live-wissels met vóór-/nástatus, artefact, approver, routecontrole, rollbackdoel) en checkboxsemantiek (`bronwijziging`/`documentatie-sync`/`staging-geverifieerd`/`live-deployed`; open vinkje blokkeert live-wissel).

### Gewijzigd
- **Goedkeuringspad vastgelegd** in `AGENTS.md` (Stap 4) en `STATUS.md` (sectie "Goedkeuring"): elke live-wissel/DNS-mutatie vereist voorafgaande goedkeuring van de benoemde approver (klantkopie: projecteigenaar/opdrachtgever; template: niemand benoemd), vastgelegd in `last_switch.approved_by`/`approval_ref` én de wissel-entry — zonder vastgelegde goedkeuring geen DNS-mutatie. Wissel-overzicht uitgebreid met goedkeurings- en `last_switch`-stappen.
- **`visibility: internal`-renderregel gegeneraliseerd** in `AGENTS.md`, `basis-0/content/README.md` en de drie variant-README's: renderer-contract met exacte whitelist `navigation`/`cta`/`pages`; elke andere top-level key met `visibility: internal` wordt nooit gerenderd in geen enkele payload (HTML, bundles, RSC-data, API, sourcemaps); `visibility: internal` is een classificatieveld — de whitelist is de afdwinging; debug op live volledig uit (`?debug=1` genegeerd/404). Variant B heeft nu dezelfde expliciete allowlist als A en C.
- Oude CHANGELOG-claim gecorrigeerd: `visibility: internal` "garandeert" geen lekpreventie — het is een classificatieveld dat via allowlist-rendering en controles wordt afgedwongen.
- `basis-0/content/README.md` en `basis-0/figma/README.md`: sectietype-tabel en schema-verwijzing toegevoegd; `pages.schema.json` is gezaghebbend voor `sections[].type`.

### Sync-status naar varianten
- [x] Documentatie-sync in README's van Variant A, B en C (allowlist/debugcontract + schema-verwijzing)

## [2026-11-28] - Ronde 3 audit-fixes: CI-gate, CODEOWNERS en PR-template
### Toegevoegd
- `.github/workflows/validate.yml` (nieuw): CI-gate op PR's en pushes naar `main` — JSON-syntaxis, `pages.json` tegen `pages.schema.json` (ajv, draft 2020-12), nav↔pages-invariant, tokens-drift, de 1-Live-regel (`count(live) ≤ 1`, frontmatter↔tabel-sync, hoofddomein niet actief bij `STANDBY`) en DNS-neutrale placeholders.
- `scripts/validate-content.mjs` en `scripts/validate-governance.mjs` (nieuw): dependency-vrije validators die dezelfde checks lokaal en in CI draaien.
- `.github/CODEOWNERS` (nieuw): verplichte review-eigenaren voor `basis-0/`, `AGENTS.md`, `STATUS.md`, `CHANGELOG.md`, `README.md`, `.github/` en `scripts/` — met `@[GITHUB-TEAM-NAAM]` als in te vullen placeholder in de klantkopie.
- `.github/pull_request_template.md` (nieuw): PR-checklist met bron-/preview-eisen én het vastgelegde goedkeurings- en rollbackpad bij live-wissels (approver, statuscommit vóór DNS, `last_switch`/`rollback_target`, postdeploy-verificatie).
- `AGENTS.md` sectie 4 "Afdwinging" (nieuw): verwijst naar CI, CODEOWNERS en PR-gate in plaats van alleen proza-regels.
- `README.md`: aanlooproute toegevoegd (documentatie-index, klantkopie-start in 3 stappen, verwijzing naar branch protection).

### Sync-status naar varianten
- [ ] Variant A (Edge / Astro)
- [ ] Variant B (WordPress)
- [ ] Variant C (Next.js / App)

## [2026-11-28] - Ronde 4: open restpunten weggewerkt (neutraliteit, generator, debug-auth, definities)
### Gewijzigd
- `.github/CODEOWNERS`: de ingevuld echte GitHub-handle (incl. TODO-comment) vervangen door de placeholder `@[GITHUB-TEAM-NAAM]` met invulinstructie — de template blijft neutraal (AGENTS.md regel 7: geen echte GitHub-gebruikers/teams in de template); sluit nu aan bij de claim in de ronde-3-entry en `README.md`.
- `scripts/generate-tokens-css.mjs` (nieuw): dependency-vrije generator die `tokens.css` uit `tokens.json` genereert, met `--check`-modus (exit 1 bij drift) voor CI. `tokens.css` is na regeneratie byte-identiek — het "gegenereerde artefact" is nu aantoonbaar synchroon met de enige bron.
- `.github/workflows/validate.yml`: extra CI-stap `node scripts/generate-tokens-css.mjs --check` (tokens-driftpreventie op PR's en pushes naar `main`).
- `AGENTS.md`: **map vs. branch gedefinieerd** — in de template leven varianten als mappen; in de klantkopie mogen A/C ook als branches (`variant-a`/`variant-c`), met `STATUS.md`/`CHANGELOG.md` op `main` als enige gezaghebbende bron. Tokens-sync vermeldt de generator. Debugweergave op staging nu expliciet `noindex` **én achter authenticatie** (bijv. HTTP basic auth) — `?debug=1` zonder auth is geen afgeschermde weergave.
- `STATUS.md`: definitie van "synchroon met Basis 0" in het wissel-overzicht stap 1 (`variants.<id>.basis0_commit` ingevuld/gelijk aan de basis-0-commit én geen open sync-vinkje in `CHANGELOG.md`).
- `basis-0/content/README.md` en de README's van Variant A, B en C: debugregel aangescherpt (staging-debug achter authenticatie) en tokens-bullet verwijst naar de generator.
- `README.md`: scripts-index vermeldt nu ook de tokens-generator.

### Sync-status naar varianten
- [x] Documentatie-sync in README's van Variant A, B en C (generator-verwijzing + debug-authenticatie); geen codewijziging nodig — Basis 0-content ongewijzigd
- De open vinkjes bij "Initiële setup" en "Ronde 3" betroffen template-governance zonder variantimpact; met bovenstaande documentatie-sync zijn de variant-README's synchroon met Basis 0. In de template is geen live-wissel gepland.

## [2026-11-28] - Ronde 5: Variant A reference-renderer met runtime-afdwinging van het publieke contract
### reden
- De audit-synthese wees uit dat `visibility: internal`, de whitelist en de debug/noindex-regels tot dan alleen als proza/CI-check bestonden — er was geen applicatiecode die ze runtime afdwingt (varianten bevatten alleen README's).

### Toegevoegd
- `variant-a-edge/src/allowlist.mjs`: `toPublicDto()` — expliciete allowlist/DTO (`navigation`, `cta`, `pages` + per veld whitelists); interne keys en onbekende velden worden weggefilterd, missende publieke key → fail-fast.
- `variant-a-edge/src/guard.mjs`: `assertNoInternalLeak()` — harde blokkade vóór elke response/build (raw + geëscapete vorm); gooit bij lek van interne keys, `"visibility"`-marker of geserialiseerde interne JSON.
- `variant-a-edge/src/render.mjs` + `html.mjs`: statische renderer (geen client-side JS) die alleen de DTO rendert, guard draait vóór output; debugblok alleen als `debug: true` (nooit in productie).
- `variant-a-edge/src/server.mjs`: edge-style handler — non-productie krijgt `X-Robots-Tag: noindex, nofollow` op élke response; staging/preview achter HTTP basic auth (`STAGING_USER`/`STAGING_PASS`); `?debug=1` in productie → 404, elders alleen ná auth; routes: pagina-slugs + `/api/pages` (DTO-only), alles else 404; guard-blokkade → 404 zonder body-lek.
- `variant-a-edge/src/build.mjs` (statische preview-build naar `dist/` met noindex meta + `_headers`), `src/serve.mjs` (lokale preview-server), `package.json`, `.gitignore`.
- `variant-a-edge/test/` (nieuw, `node --test`, 19 tests): allowlist/DTO-filtering incl. gepoisonde bron, guard-blokkades, server: productie 200 zonder noindex/debug, `?debug=1`→404 in productie, staging 401 zónder auth / 200 mét auth + noindex header én meta, debugblok onderaan, API DTO-only, onbekende routes 404, build-smoke.
- `.github/workflows/validate.yml`: CI-stap `node --test "variant-a-edge/test/*.test.mjs"` + build-smoke.

### Sync-status naar varianten
- [x] Variant A: reference-code + tests (bronwijziging in variant conform contract uit `basis-0/content/README.md`)
- [ ] Variant B (WordPress) — nog geen code in template
- [ ] Variant C (Next.js / App) — nog geen code in template

## [2026-11-28] - Ronde 6: Pages-overzichtspagina en afscherming interne bronbestanden
### reden
- De GitHub Pages-omgeving publiceerde de volledige repo-root: interne bronbestanden (`basis-0/`), validators en variant-code waren publiek URL-bereikbaar, de site was niet `noindex` en de Pages-omgeving was nergens geregistreerd. Dit staat op gespannen voet met `AGENTS.md` (Stap 5 en regels 5-6) en `basis-0/content/README.md` (geen ruwe bron- of meta-JSON op publieke URL's; preview altijd `noindex, nofollow`).

### Toegevoegd
- `docs/index.html` (nieuw): statische documentatie-overzichtspagina als enige gepubliceerde content — samenvatting van de README-aanlooproute, de actuele status- en variantentabel uit `STATUS.md` (`live_variant: none`; alle varianten `STANDBY`) en een mappenoverzicht met klikbare verwijzingen naar de bestanden op GitHub. `noindex, nofollow` via meta-robots; geen ruwe bron-, meta- of debug-JSON op de pagina. NB: pas in de klantkopie de org/repo-verwijzingen in dit bestand aan.
- `.github/CODEOWNERS`: `/docs/` toegevoegd als verplicht review-pad (enige gepubliceerde map op de Pages-site).

### Gewijzigd
- `README.md`: aanlooproute uitgebreid met `docs/` — GitHub Pages publiceert uitsluitend deze map (Pages-source: `main` / `docs`), zodat `basis-0/`, `scripts/` en variant-code niet publiek bereikbaar zijn.
- `scripts/validate-governance.mjs`: `github.com` toegevoegd aan `ALLOWED_HOSTS` (infrastructuur-host voor klikbare GitHub-verwijzingen in `docs/index.html`; geen klantdomein, dus zonder effect op de DNS-neutraliteitseis voor klantdomeinen).

### Governance-check
- `basis-0/`, `variant-a-edge/`, `variant-b-wordpress/` en `variant-c-app/` zijn **niet aangeraakt**; `STATUS.md` is **ongewijzigd** (`live_variant: none`, geen live-wissel; 1-Live-regel intact).
- Handmatige actie na merge (niet via commit te regelen): zet in GitHub Settings, Pages de source om van "Deploy from a branch: `main` / `(root)`" naar "`main` / `/docs`". Daarmee zijn `basis-0/`, `scripts/` en de variant-code niet langer publiek bereikbaar; `docs/index.html` is dan de enige pagina op de Pages-site.

### Sync-status naar varianten
- [x] Documentatie-sync (template-governance zonder variantimpact; geen codewijziging in `basis-0/` of varianten)
