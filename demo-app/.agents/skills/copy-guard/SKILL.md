---
name: copy-guard
description: >-
  Mekanisk språksjekk for HTML, Markdown og UI tekst. Kjør alltid
  etter redigering av tekstfiler for å fange tankestreker, midtpunkt og
  kolon i overskrifter med eksakt linjenummer.
---

# copy-guard

Språkmodeller skriver ofte tankestreker, midtpunkt og kolon i overskrifter
selv når de får beskjed om å la være. Denne ferdigheten overlater selve
kontrollen til et skript i stedet for gjetting.

## Når du skal kjøre sjekken

Kjør skriptet etter enhver endring i `.html`, `.md` eller `.txt` filer før du
melder deg ferdig.

## Kommando

```bash
node .agents/skills/copy-guard/scripts/check-copy.js <mappe-eller-fil>
```

## Hva du gjør ved feil

- Exit kode `0` betyr null funn. Du kan gå videre.
- Exit kode `1` lister hver feil med filsti og linjenummer. Rett alle linjene
  og kjør skriptet på nytt til det returnerer `0`.
