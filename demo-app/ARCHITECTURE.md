# Arkitekturoversikt

`demo-app` er en kompakt oppgaveapp i Node.js som bruker kun innebygde kjernemoduler i kjøretid.

## Moduler

- `server.js` eier HTTP-serveren, JSON-endepunktene under `/api/`, tilgangskontroll for eksport og filbasert lesing og skriving av oppgaver.
- `public/index.html` leverer brukergrensesnittet direkte fra `server.js` på `/` og `/index.html`.
- `data/tasks.json` er standard lagringsfil for oppgavelisten i JSON-format (liste av `{ id, title, done }`).
- `test.js` starter serveren som en egen prosess og kjører ende-til-ende-tester mot en midlertidig datafil i `os.tmpdir()`.

## Dataflyt

1. Ved oppstart leser `server.js` oppgavelisten fra filen angitt av `DATA_FILE`, eller `data/tasks.json` hvis variabelen ikke er satt. Manglende fil starter som tom liste.
2. `GET /api/tasks` returnerer gjeldende oppgaveliste med valgfri filtrering på `status` (`all`, `active`, `done`).
3. `POST`, `PATCH` og `DELETE` under `/api/tasks` skriver hele den oppdaterte listen tilbake til disk før svaret sendes.
4. `GET /api/admin/export` krever gyldig `x-admin-token` som matcher `ADMIN_TOKEN`, og svarer `401` ellers.

## Faste arkitekturgrenser

- Ingen eksterne pakker i `dependencies`. Kun innebygde Node.js-moduler brukes i kjøretid.
- `/api/admin/export` skal alltid avvise forespørsler uten gyldig `x-admin-token` med `401`.
- Tester skal alltid overstyre `DATA_FILE` til en isolert midlertidig fil slik at lokale data i `data/tasks.json` ikke påvirkes.
