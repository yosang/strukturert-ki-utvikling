# Strukturert utvikling med KI agenter

Startprosjekt og arbeidsmappe for videokurset på Utdannet.no. Her bygger du prosjektregler i `AGENTS.md`, flyttbare `SKILL.md` mapper, deterministiske Node skript, prosjektmanifest, uavhengig kontroll av `git diff`, lokale hooks, GitHub Actions og et søkbart kodekart.

## Kom i gang

Klon prosjektet og sjekk at du har Node.js 20 eller nyere installert, før du kjører testene i `demo-app/`.

```bash
git clone https://github.com/yosang/strukturert-ki-utvikling.git
cd strukturert-ki-utvikling
node -v
npm --prefix demo-app test
```

Får du en feilmelding i Windows PowerShell om at `npm.ps1` er sperret, kan du bruke `npm.cmd --prefix demo-app test` eller kjøre `node demo-app/test.mjs` direkte.

Vil du starte øvingsappen i nettleseren, kjører du kommandoen under og åpner `http://localhost:4000`.

```bash
npm --prefix demo-app start
```

## Mappestruktur

- `demo-app/` er en selvstendig oppgaveserver i ren Node.js uten eksterne pakker i kjøretid. Alle sjekkskript, faser og sikkerhetskontroller testes mot denne mappen.
- `lab/` er arbeidsmappen der du bygger dine første ferdigheter, skript og manifester steg for steg før vi kobler dem sammen inne i `demo-app/`.

## Grener per kapittel

Hvert kapittel har sin egen ferdige gren i Git slik at du når som helst kan sammenligne koden din eller hoppe rett inn i et bestemt kapittel.

- `main` inneholder den rene startkoden for Kapittel 1.
- `kapittel-2-ferdig` inneholder `lab/my-website/` med `AGENTS.md` og `clean-ui`.
- `kapittel-3-ferdig` inneholder `copy-guard` og `proof-verify`.
- `kapittel-4-ferdig` inneholder `project-init`, `feature-slice`, Prettier og nye API ruter.
- `kapittel-5-ferdig` inneholder `verify-phase.mjs`, oppgavefilter, lokale hooks og GitHub Actions.
- `kapittel-6-ferdig` inneholder fillagring på disk, `architecture-trail`, kodekart og arkitekturlogg.

## Vanlige feller å være obs på

- Ikke åpne `demo-app/public/index.html` med Live Server i editoren. Live Server serverer kun statiske filer på en annen port uten API rutene i `server.js`, slik at `fetch("/api/tasks")` feiler og oppgavelisten forblir tom. Bruk alltid `npm --prefix demo-app start` på `http://localhost:4000`.
- Kodeeditorer skanner `.agents/skills/` og lokale hooks fra mappen du har åpen som aktivt workspace og oppover, aldri nedover i undermapper. Når vi tester selvgående ferdigheter og hooks inne i `demo-app/` senere i kurset, åpner du selve `demo-app/` som aktiv mappe i editoren.
