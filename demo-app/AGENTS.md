# Prosjektregler for demo-app

Dette er en kompakt oppgaveapp i Node.js med innebygd HTTP server.

## Faste krav

- Endepunktet `/api/admin/export` skal alltid kreve gyldig `x-admin-token` og svare `401` ellers.
- Hold selve serverkoden fri for eksterne pakker i `dependencies`. Behold kun utviklerverktøy som ligger under `devDependencies` og det skal ikke installeres nye uten godkjenning.

## Obligatoriske sjekker før commit

- Kjør `npm run format` og `npm test`
