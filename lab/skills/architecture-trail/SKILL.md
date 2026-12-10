---
name: architecture-trail
description: >-
  Oppdaterer passiv prosjektoversikt i docs/README.md (Ctrl+F kodekart) og
  developerlog.md (kompakt ADR tabell). Aktiver KUN når en endring berører
  sikkerhet, autentisering, datamodell, lagring eller ny kjernestruktur.
  Skal aldri kjøres ved vanlige UI endringer, tekstfikser eller små bugfikser.
---

# architecture-trail

Holder kursfortegnelsen i prosjektet oppdatert slik at en utvikler raskt kan
ta over koden manuelt senere, uten å legge lang dokumentasjon inn i AGENTS.md.

## 1. Oppdater kodekartet i docs/README.md

Opprett eller oppdater `docs/README.md` i prosjektet (hold hele filen under 50
linjer) med en tabell kalt `## Hvor i koden endrer jeg X?` med tre kolonner
(`Område`, `Fil`, `Sentrale funksjoner og søkeord (Ctrl+F)`).

## 2. Legg til en rad i developerlog.md

Opprett eller oppdater tabellen `## Sentrale arkitekturbeslutninger` i
`developerlog.md` i prosjektroten med tre kolonner (`#`, `Område`, `Beslutning
og begrunnelse`).

Skriv maks 2 til 3 setninger i raden som svarer på tre ting.
1. Hvorfor denne løsningen ble valgt.
2. Hvilke nøkkelfiler som eier logikken.
3. Hvilken fallgruve man må passe på ved manuell endring senere.
