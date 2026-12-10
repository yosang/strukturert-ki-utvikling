# Kodekart for demo-app

Rask oversikt for å finne frem i koden med `Ctrl+F` ved manuell videreutvikling.

## Hvor i koden endrer jeg X?

| Område | Fil | Sentrale funksjoner og søkeord (Ctrl+F) |
| :--- | :--- | :--- |
| Filbasert lagring av oppgaver | `server.js` | `loadTasksFromDisk`, `saveTasksToDisk`, `DEFAULT_TASKS` |
| Oppgave API og filtrering | `server.js` | `/api/tasks`, `readJsonBody` |
| Admin eksport og tilgangssjekk | `server.js` | `/api/admin/export`, `x-admin-token`, `ADMIN_TOKEN` |
| Klientvisning og filterknapper | `public/index.html` | `loadTasks`, `data-filter`, `currentFilter` |
| Integrasjonstester med isolert fil | `test.js` | `demo-app-test-`, `testDataFile` |
