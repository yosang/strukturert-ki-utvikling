---
name: feature-slice
description: >-
    Bygger en ny funksjon trinnvis i tre faser (plan, fokusert bygging og
    verifisering) styrt av prosjektets manifest. Bruk når du skal legge til en
    ny funksjon, et nytt API endepunkt eller en ny UI komponent.
---

# feature-slice

Trinnvis bygging som holder kontekstbruken lav og hindrer at agenten skriver
kode før planen er godkjent.

## Forutsetning

Les prosjektets manifestfil før du starter (`project.manifest.json`). Hvis den ikke finnes, eller hvis
`package.json` eller `discover.js` er nyere enn manifestet, kjør
`project-init` (`discover.js`) først slik at manifestet alltid er oppdatert.

## Faser som lastes en om gangen

| Fase   | Fil som skal leses             | Stoppunkt                         |
| :----- | :----------------------------- | :-------------------------------- |
| Fase 1 | `references/phase-1-plan.md`   | Ja, vent på brukerens godkjenning |
| Fase 2 | `references/phase-2-build.md`  | Nei, gå videre til Fase 3         |
| Fase 3 | `references/phase-3-verify.md` | Ja, presenter verifisert resultat |
