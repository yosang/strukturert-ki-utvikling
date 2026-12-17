---
name: architecture-docs
description: >-
    Oppdaterer passiv prosjektoversikt i ARCHITECTURE.md (modulstruktur og arkitekturgrenser) og docs/adr.md (Architecture Decision Records).
    Aktiver KUN når en endring berører sikkerhet, autentisering, datamodell, lagring eller ny modulstruktur.
    Skal aldri kjøres ved vanlige UI endringer, tekstfikser ellre små bugfikser.
---

# architecture-docs

Holder passiv arkitekturdokumentasjon kort og oppdatert på disk slik at utviklere og nye agentøkter raskt får overblikk, uten å fylle opp AGENTS.md.

## 1. Oppdater ARCHITECTURE.md på modulnivå

Opprett eller oppdater `ARCHITECTURE.md` i prosjektroten (maks 45 linjer).
Beskriv kun grove moduler, dataflyt og faste arkitekturgrenser som sjelden
endrer seg. Unngå linjenumre og små hjelpefunksjoner som fort blir utdatert.

## 2. Legg til en ny ADR i docs/adr.md

Opprett eller oppdater `docs/adr.md` med et kort nytt avsnitt nummerert i
rekkefølge (`## ADR 001 ...`, `## ADR 002 ...`). Hver beslutning skal ha fire
korte punkter på til sammen maks ti linjer.

- **Status** (`Godkjent` eller `Erstattet av ADR ...`)
- **Kontekst** (hvilket problem eller hvilken begrensning som utløste valget)
- **Beslutning** (hva vi faktisk valgte og hvilke moduler som eier logikken)
- **Konsekvenser** (gevinsten vi får og hvilken fallgruve man må passe på senere)
