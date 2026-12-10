# Prosjektregler for demo-app

Dette er en kompakt Node oppgaveapp med innebygd HTTP server.

## Faste krav

- Endepunktet `/api/admin/export` skal alltid kreve gyldig `x-admin-token` og svare `401` ellers.
- Hold selve serverkoden fri for eksterne pakker (kun innebygde Node moduler, kun utviklerverktøy som Prettier i `devDependencies`).

## Obligatoriske sjekker før commit

- Kjør `npm test`.
- Etter redigering av HTML eller Markdown, kjør `node .agents/skills/copy-guard/scripts/check-copy.js .`.
- Ved endringer i `server.js` eller tre eller flere filer, kjør uavhengig kontroll etter `.agents/skills/proof-verify/SKILL.md`.

## Arkitekturspor og dokumentasjon

- Kodekart og ADR ligger i `docs/README.md` og `developerlog.md` (les kun ved behov).
- Vanlige funksjoner, tekstendringer og små bugfikser skal IKKE dokumenteres.
- Hvis en endring berører sikkerhet, autentisering, datamodell, lagring eller kjernestruktur, kjør `.agents/skills/architecture-trail/SKILL.md` før du avslutter.
