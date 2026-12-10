# Fase 2. Fokusert bygging

Bygg kun det som ble godkjent i Fase 1.

0. Kjør `node .agents/skills/feature-slice/scripts/verify-phase.js <build-id> 2`
   før du endrer kode. Stopp umiddelbart hvis skriptet returnerer feil.
1. Hold endringen liten og avgrenset (helst under 150 til 200 linjer).
2. Ikke rydd eller skriv om urelatert kode i samme runde.
3. Oppdater eller legg til minst en test som beviser at den nye funksjonen
   virker.
4. Gå direkte videre til Fase 3 når endringen er lagret på disk.
5. Legg til en kort JSDoc kommentar over nye hjelpefunksjoner og tomme linjer
   mellom logiske steg så koden er lett å skumlese ved manuell gjennomgang.
6. Oppdater `.build-state/<build-id>.json` til `"completedPhases": [1, 2]`
   før du går videre til Fase 3.
