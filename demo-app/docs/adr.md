# Arkitekturbeslutninger

## ADR 001 Filbasert JSON-lagring for oppgaver

- **Status** Godkjent
- **Kontekst** Oppgaver lå tidligere kun i en hardkodet liste i minnet i `server.js`, slik at endringer gikk tapt ved omstart av serveren.
- **Beslutning** `server.js` leser og skriver oppgaver som en JSON-liste til `data/tasks.json` som standard, med overstyring via miljøvariabelen `DATA_FILE`. `test.js` bruker alltid en midlertidig fil i `os.tmpdir()`.
- **Konsekvenser** Oppgaver overlever omstart uten nye avhengigheter, og tester er isolert fra lokale data. Løsningen er synkron og enkel, så den passer ikke for flere samtidige serverprosesser mot samme fil uten låsing senere.

## ADR 002 Utvidet oppgavemodell og statiske filer

- **Status** Godkjent
- **Kontekst** Appen trengte prioritet, kategori, søk, filter og nøkkeltall uten å brekke eksisterende oppgaver i `data/tasks.json`, samt separert HTML, CSS og JS under `public/`.
- **Beslutning** `server.js` normaliserer oppgaver ved innlasting med standardverdiene `priority: "middels"` og `category: ""`, validerer `priority` mot `lav`, `middels` og `høy`, returnerer `stats` og `categories` sammen med `tasks` i `GET /api/tasks`, og serverer `.html`, `.css` og `.js` fra `public/` med sjekk mot mappevandring.
- **Konsekvenser** Eldre oppgaver fungerer uten manuell migrering, og nøkkeltallene holder seg oppdatert uavhengig av valgt filter. Ved første skriving lagres normaliserte felt tilbake til filen.
