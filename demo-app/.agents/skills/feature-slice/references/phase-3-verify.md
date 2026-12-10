# Fase 3. Stabilisering og verifisering

1. Kjør alle tilgjengelige kommandoer fra `manifest.commands` i rekkefølgen
   `format`, `test`, `typecheck`, `lint`, `build`. Hopp kun over kommandoer
   som er `null`.
2. Hvis en kommando feiler, rett feilen og kjør på nytt (maks 3 forsøk).
3. Fjern eventuell midlertidig feilsøkingskode eller ubrukte variabler.
4. Rapporter nøyaktig hvilke filer som ble endret og hvilke kommandoer som
   bestod.
