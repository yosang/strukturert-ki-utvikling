---
name: proof-verify
description: >-
  Uavhengig kontroll av kodeendringer etter Proof Agent mønsteret. Bruk alltid
  når tre eller flere filer er endret, når kritiske filer er rørt, eller når
  brukeren ber om uavhengig verifisering før commit.
---

# proof-verify

Agenten som skrev koden får aldri godkjenne sitt eget arbeid.

## Arbeidsflyt

1. Kjør `node .agents/skills/proof-verify/scripts/prepare-diff.js . proof.json`
   inne i `demo-app/` for å hente rå `git diff` og prosjektets regler.
2. Start en separat subagent uten chathistorikk fra byggingen (eller be brukeren
   lime kontrollpakken inn i en fersk chat hvis verktøyet ikke støtter subagenter).
   Gi kun den opprinnelige bestillingen og kontrollpakken fra steg 1.
3. Krev at kontrollagenten svarer med nøyaktig en overskrift øverst i svaret
   (`### PASS`, `### FAIL` eller `### PARTIAL`).

## Krav til kontrollagenten

- Ikke stol på arbeideragentens oppsummering.
- Hvis koden oppfyller bestillingen og reglene uten reelle feil, svar `### PASS`
  og stopp. Ikke finn opp teoretiske problemer eller gjør stilpreferanser om til
  `### FAIL`.
- Hvert funn under `### FAIL` skal oppgi filnavn, linje fra diffen og konkret
  konsekvens.
- Hvis koden eller testene ikke ble kjørt, bruk `### PARTIAL` i stedet for å
  gjette at alt virker.
