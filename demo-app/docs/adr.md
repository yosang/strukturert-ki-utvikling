# Arkitekturbeslutninger

## ADR 001 Filbasert JSON-lagring for oppgaver

- **Status** Godkjent
- **Kontekst** Oppgaver lå tidligere kun i en hardkodet liste i minnet i `server.js`, slik at endringer gikk tapt ved omstart av serveren.
- **Beslutning** `server.js` leser og skriver oppgaver som en JSON-liste til `data/tasks.json` som standard, med overstyring via miljøvariabelen `DATA_FILE`. `test.js` bruker alltid en midlertidig fil i `os.tmpdir()`.
- **Konsekvenser** Oppgaver overlever omstart uten nye avhengigheter, og tester er isolert fra lokale data. Løsningen er synkron og enkel, så den passer ikke for flere samtidige serverprosesser mot samme fil uten låsing senere.
