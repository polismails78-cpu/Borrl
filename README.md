# Borrl

App om drankjes bij te houden, alleen of samen met vrienden. 18+.

De app: https://polismails78-cpu.github.io/Borrl/

- `docs/` is de app. GitHub Pages toont deze map.
- `server/` is de server: een Cloudflare Worker met een D1-database.
- `docs/kaart.js` tekent de deelkaarten, `docs/fotos/` bevat de foto's.
- `live.mjs` zet de server online en vult het adres in de app in.

## Lokaal draaien

    cd server
    wrangler d1 migrations apply borrl --local
    wrangler dev --port 8787
    node test/api.mjs

Maak eerst `server/.dev.vars` met `PEPPER="<minstens 32 willekeurige tekens>"`. Serveer `docs/` op `http://localhost:8123`.

## Na een wijziging in `docs/`

    node versie.mjs

Dit geeft de app een nieuw versienummer. Zonder die stap blijven telefoons de oude versie uit hun opslag tonen. Zet daarna alles op GitHub.

## Online zetten

    wrangler login
    node live.mjs
    node live.mjs <github-naam> <account-id>

Zet daarna de code op GitHub in een repository met de naam `Borrl` en kies bij Settings, Pages: branch `main`, map `/docs`.

Verander het geheim `PEPPER` op Cloudflare nooit: dan werken alle wachtwoorden en herstelcodes niet meer.

De bronnen en licenties van de foto's staan in `docs/fotos/bronnen.js`.

## Kaart

De kaart gebruikt MapLibre GL 5.24.2 (BSD-3, in `docs/lib/`) met kaartbeelden van OpenFreeMap. Plaatsen zoeken gaat vanuit de app naar Photon.
