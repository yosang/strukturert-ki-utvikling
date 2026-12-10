# Fase 3. Stabilisering og verifisering

0. Kjør `node .agents/skills/feature-slice/scripts/verify-phase.js <build-id> 3`
   før du starter verifiseringen.
1. Kjør alle tilgjengelige kommandoer fra `manifest.commands` i rekkefølgen
   `format`, `test`, `typecheck`, `lint`, `build`. Hopp kun over kommandoer
   som er `null`.
2. Hvis en kommando feiler, rett feilen og kjør på nytt (maks 3 forsøk).
3. Fjern eventuell midlertidig feilsøkingskode eller ubrukte variabler.
4. Rapporter nøyaktig hvilke filer som ble endret og hvilke kommandoer som
   bestod.
5. Når alle tester i manifestet har bestått, kjør `.agents/skills/proof-verify/SKILL.md`
   (`prepare-diff.js`), gjennomfør uavhengig kontroll og oppdater `.build-state/<build-id>.json`
   til `"completedPhases": [1, 2, 3]` før du foreslår commit.
