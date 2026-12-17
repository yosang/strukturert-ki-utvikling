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
