# Prosjektregler for demo-app

Dette er en kompakt oppgaveapp i Node.js med innebygd HTTP server.

## Faste krav

- Endepunktet `/api/admin/export` skal alltid kreve gyldig `x-admin-token` og svare `401` ellers.
- Hold selve serverkoden fri for eksterne pakker i `dependencies`. Behold kun utviklerverktøy som ligger under `devDependencies` og det skal ikke installeres nye uten godkjenning.

## Obligatoriske sjekker før commit

- Kjør `npm run format` og `npm test`

## Arkitektur og beslutningslogg

- Moduloversikt og arkitekturgrenser ligger i `ARCHITECTURE.md`, og arkitekturbeslutninger ligger i `docs/adr.md` (leses kun ved behov).
- Vanlige UI endringer, tekstfikser og små bugfikser skal IKKE dokumenteres der.
- Når en endring berører sikkerhet, autentisering, datamodell, lagring eller modulstruktur, oppdater dokumentasjonen etter `.agents/skills/architecture-docs/SKILL.md`.

## Regler for grensesnitt

- Hold HTML, CSS og JS i separate filer under public/ og pek mot disse. Ingen inline style="" eller `<style>/<script> blokker.`
- `css/styles.css` skal kun inneholde `@import url(...)` linjer, ingen direkte CSS regler.
- Legg grunnmuren (`variables.css`, `reset.css`, og `layout.css`) i `css/imports`, og del opp komponenter i egne CSS filer under `css/`.
- Samle farger, avstander og avrunding som CSS variabler i `:root` i `variables.css` og bruk dem konsekvent.
- Skriv mobile first og responsiv CSS.
