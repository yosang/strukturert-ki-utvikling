# Prosjektoversikt

Dette repoet inneholder to arbeidsområder for praktisk arbeid med KI agenter.

- `lab/` brukes til å bygge gjenbrukbare ferdigheter (`SKILL.md`), Node skript og manifester.
- `demo-app/` er en frittstående Node.js HTTP server med tilhørende tester i `demo-app/test.js`.

## Faste rammer

- Serveren i `demo-app/` kjører på innebygde Node.js moduler uten eksterne pakker i `dependencies`.
- Kjør `npm --prefix demo-app test` for å verifisere at eksisterende endepunkter i `demo-app/` fungerer.
- Etter hver fullførte oppgave, sjekk git status og foreslå små, logiske commits med Conventional Commits (aldri git push --force).