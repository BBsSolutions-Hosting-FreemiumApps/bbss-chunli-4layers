## Samenvatting
<!-- Wat verandert er en waarom? Verwijs naar issue/taak. Welke laag (Basis 0 / Variant A / B / C)? -->

## Checklist — bron & content
- [ ] Wijziging is eerst in `basis-0/` doorgevoerd (of: bewust alleen documentatie/hotfix — vermeld terugzet-notitie in `CHANGELOG.md`)
- [ ] `CHANGELOG.md` heeft een entry met datum, auteur en reden; sync-checkboxes zijn bijgewerkt
- [ ] `pages.json` voldoet aan `basis-0/content/pages.schema.json` en elke `navigation`-slug heeft een pagina in `pages[]`
- [ ] `tokens.css` is opnieuw gegenereerd uit `tokens.json` (niet handmatig bewerkt)

## Checklist — preview & publicatie
- [ ] Geen ruwe bron-, meta- of debug-JSON in publieke output (alleen de whitelist `navigation`, `cta`, `pages`; interne keys hebben `"visibility": "internal"`)
- [ ] Staging/preview is `noindex, nofollow`
- [ ] Domeinverwijzingen zijn DNS-neutraal (`.example`/`.invalid`) tot klantprovisioning

## Checklist — live-wissel (alleen invullen indien van toepassing)
- [ ] Voorafgaande goedkeuring van de benoemde approver is vastgelegd: `last_switch.approved_by` + `approval_ref` in `STATUS.md`
- [ ] `STATUS.md`-frontmatter én -tabel zijn in één statuscommit bijgewerkt (oud `STANDBY` + nieuw `LIVE`) — vóór de DNS-mutatie
- [ ] `last_switch` is volledig ingevuld, inclusief `rollback_target`
- [ ] Staging-test uitgevoerd; `variants.<id>.test_status`, `basis0_commit` en `deploy_commit` ingevuld
- [ ] Na deploy: healthcheck op live gedaan (geen meta-/debug-JSON zichtbaar); bij falen rollback uitgevoerd (DNS + status terug naar `rollback_target`) en vastgelegd in `CHANGELOG.md`

## Testplan
<!-- Welke stappen zijn op staging geverifieerd (desktop/mobiel, links, formulieren, console-fouten)? -->
