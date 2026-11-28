---
# Machine-leesbare status (schema versie 1) — houd dit blok synchroon met de tabel hieronder.
schema_version: 1
project: "Chunli (Nancy Lee Wong)"
live_domain: "www.chunli.nl"              # bestemming voor de LIVE-variant; de huidige live-site draait nog op de bestaande WordPress-omgeving
live_variant: none                        # none | a | b | c — maximaal 1 variant live (pilot: nog geen)
last_switch:                              # verplicht in te vullen bij elke live-wissel
  date: null                             # ISO 8601-datum van de wissel
  from_variant: null                      # vorige LIVE-variant (of null bij eerste livegang)
  to_variant: null                        # nieuwe LIVE-variant
  approved_by: null                       # benoemde approver (naam/rol) die de wissel vooraf goedkeurde
  approval_ref: null                      # verwijzing naar vastgelegde goedkeuring (PR/issue/log)
  rollback_target: null                   # variant/artefact waarnaar bij falen wordt teruggezet
variants:
  a:
    status: standby                       # standby | live
    preview_url: "https://chunli-variant-a.example"
    basis0_commit: null                   # laatste gesynchroniseerde basis-0-commit
    deploy_commit: null                   # commit/artefact dat op preview draait
    test_status: null                     # laatste staging-testuitslag (bijv. "pass 2026-01-01")
  b:
    status: standby
    preview_url: "https://staging-chunli.example"
    basis0_commit: null
    deploy_commit: null
    test_status: null
  c:
    status: standby
    preview_url: "https://chunli-variant-c.example"
    basis0_commit: null
    deploy_commit: null
    test_status: null
---

# Project Status — Chunli (Nancy Lee Wong)

> Pilot-stand: in deze klantkopie is nog **geen** variant `LIVE`. De huidige live-site chunli.nl draait op de bestaande WordPress-omgeving en valt buiten deze varianten-registratie. Bij een toekomstige livegang wordt exact **één** variant (A, B of C) aangewezen als `LIVE` — maximaal 1 live.

De YAML-frontmatter bovenaan is de **machine-leesbare bron** van de status; de tabel hieronder is de mens-leesbare weergave ervan. Invarianten: `live_variant` is hooguit één variant; als `live_variant` een variant is, staat `variants.<id>.status` op `live` en alle overige op `standby`; een `STANDBY`-variant heeft nooit het hoofddomein als actieve URL. Houd frontmatter en tabel altijd synchroon — ze worden in één statuscommit bijgewerkt.

- **Live domein (bestemming voor de LIVE-variant):** `https://www.chunli.nl` — de huidige live-site draait nog op de bestaande WordPress-omgeving; een DNS-mutatie vindt pas plaats na een vastgelegde, goedgekeurde live-wissel
- **Actieve LIVE-variant:** geen (pilot) — kies A, B of C bij de eerste livegang
- **Laatste sync met Basis 0:** Variant A gesynchroniseerd op 2026-11-28 (Ronde 2, PR met Basis 0-vulling en renderer-uitbreiding; geen live-wissel)

| Laag | Stack | Status | URL / Locatie |
| :--- | :--- | :--- | :--- |
| **Basis 0** | Figma + Tokens + Content | `BRON` | `/basis-0/` (intern) |
| **Variant A** | Astro / HTML5 | `STANDBY` | `https://chunli-variant-a.example` (preview-placeholder — preview-doel nog te bepalen) |
| **Variant B** | WordPress + CrocoBuilder | `STANDBY` | `https://staging-chunli.example` (staging-placeholder — het hoofddomein is bestemming, geen actieve status) |
| **Variant C** | Next.js / Sanity | `STANDBY` | `https://chunli-variant-c.example` (staging/preview-placeholder) |

## Kort wissel-overzicht (maximaal 1 variant LIVE — status altijd vóór DNS)
1. Controleer of de doelvariant synchroon loopt met `basis-0/` en `CHANGELOG.md`: `synchroon` = `variants.<id>.basis0_commit` is ingevuld en gelijk aan de commit van de doorgevoerde basis-0-wijziging, én er staat geen open sync-vinkje (`[ ]`) voor die variant in `CHANGELOG.md`.
2. Verkrijg voorafgaande goedkeuring van de benoemde approver en leg die vast (`last_switch.approved_by` + `approval_ref` — zie "Goedkeuring" hieronder en `AGENTS.md`, Stap 4).
3. Test op staging/preview: desktop/mobiel, links, formulieren, console-fouten — en controleer dat previewpagina's `noindex` zijn en geen ruwe bron-, meta- of debug-JSON tonen (zie `AGENTS.md`, Stap 5). Vul `variants.<id>.test_status` en `basis0_commit`/`deploy_commit`.
4. Werk `STATUS.md` bij in één statuscommit: de vorige `LIVE`-variant op `STANDBY` én de doelvariant op `LIVE` (frontmatter én tabel), plus `last_switch` volledig ingevuld inclusief `rollback_target` — atomair en altijd vóór de DNS-mutatie (er mag nooit meer dan één variant `LIVE` staan).
5. Zet pas daarna de DNS/Cloudflare-route om naar de doelvariant.
6. Verifieer de live-omgeving (healthcheck; geen meta-/debug-JSON op live). Bij falen: zet DNS én `STATUS.md` terug naar `rollback_target` (rollback) en leg dat vast in `CHANGELOG.md`.

## Goedkeuring (approver)
Een live-wissel of DNS-mutatie vereist altijd voorafgaande, vastgelegde goedkeuring van de **benoemde approver**: in deze klantkopie is dat Ben Smit (BBs Solutions) als opdrachtgever van de pilot (GitHub: @BenjaminSmitBBsS); bij overdracht aan de eindklant wordt de projecteigenaar/opdrachtgever benoemd. Vastlegging gebeurt in de frontmatter (`last_switch.approved_by`, `approval_ref`) én in de wissel-entry in `CHANGELOG.md`. Zonder vastgelegde goedkeuring vindt geen DNS-mutatie plaats.
