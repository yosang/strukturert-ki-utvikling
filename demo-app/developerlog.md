# Arkitekturlogg

Korte arkitekturbeslutninger for rask teknisk overtakelse.

## Sentrale arkitekturbeslutninger

| # | Område | Beslutning og begrunnelse |
| :--- | :--- | :--- |
| 1 | Lagring på disk | Oppgaver lagres i `data/tasks.json` via `loadTasksFromDisk` og `saveTasksToDisk` i `server.js` slik at serveren beholder data ved omstart uten eksterne databasepakker. Tester må alltid sende inn en egen midlertidig `dataFile` via `DATA_FILE` slik at `npm test` aldri overskriver lokale data i `data/tasks.json`. |
