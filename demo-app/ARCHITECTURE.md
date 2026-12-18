# Arkitekturoversikt

`demo-app` er en kompakt oppgaveapp i Node.js som bruker kun innebygde kjernemoduler i kjøretid.

## Moduler

- `server.js` eier HTTP-serveren, JSON-endepunktene under `/api/`, tilgangskontroll for eksport, filbasert lagring og sikker servering av statiske filer fra `public/`.
- `public/` inneholder grensesnittet fordelt på `index.html`, `js/app.js`, `css/styles.css` (kun `@import`), `css/imports/` og komponent-CSS under `css/`.
- `data/tasks.json` er standard lagringsfil for oppgavelisten i JSON-format (liste av `{ id, title, done, priority, category }`).
- `test.js` starter serveren som en egen prosess og kjører ende-til-ende-tester mot en midlertidig datafil i `os.tmpdir()`.

## Dataflyt

1. Ved oppstart leser og normaliserer `server.js` oppgavelisten fra filen angitt av `DATA_FILE`, eller `data/tasks.json`. Eldre oppgaver uten `priority` eller `category` får standardverdiene `"middels"` og `""`. Manglende fil starter som tom liste.
2. `GET /api/tasks` returnerer `{ tasks, stats, categories }` med valgfri filtrering på `status` (`all`, `active`, `done`), `priority` (`lav`, `middels`, `høy`), `category` og `q` (søk i tittel og kategori).
3. `POST`, `PATCH` og `DELETE` under `/api/tasks` skriver hele den oppdaterte listen tilbake til disk før svaret sendes.
4. `GET /api/admin/export` krever gyldig `x-admin-token` som matcher `ADMIN_TOKEN`, og svarer `401` ellers.

## Faste arkitekturgrenser

- Ingen eksterne pakker i `dependencies`. Kun innebygde Node.js-moduler brukes i kjøretid.
- `/api/admin/export` skal alltid avvise forespørsler uten gyldig `x-admin-token` med `401`.
- Tester skal alltid overstyre `DATA_FILE` til en isolert midlertidig fil slik at lokale data i `data/tasks.json` ikke påvirkes.
