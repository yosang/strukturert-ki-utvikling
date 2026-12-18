# Kilder, standarder og praktisk hverdagsoppsett

Dette dokumentet samler alle åpne bransjestandarder, forskningsartikler og ingeniørkilder som teknikkene i kurset bygger på, sammen med en ærlig oversikt over hva som hører hjemme i vanlige hverdagsprosjekter og hva som kun trengs i større team.

## Hva du faktisk trenger i hverdagen mot spesielle tilfeller

Underveis i kurset bygger vi hver mekanisme fra bunnen av i ren Node.js slik at ingenting fremstår som svart magi. I vanlig produktutvikling på jobb trenger du ikke sette opp alle lagene i hvert eneste prosjekt.

| Verktøy fra kurset | Bruk i vanlige prosjekter (80/20 kjernen) | Når du trenger full pakke eller kan sløyfe det |
| :--- | :--- | :--- |
| Slank `AGENTS.md` (20 til 50 linjer) | **Alltid med fra dag 1.** Låser bygg og testkommandoer, mappestruktur og de få arkitekturgrensene som gjelder hver oppgave. | Hold filen kort og flytt alt oppgavespesifikt ut i ferdigheter så konteksten ikke fylles med støy. |
| Flyttbare ferdigheter i `.agents/skills/` (`SKILL.md`) | **Alltid med.** Pakk 3 til 5 gjenbrukbare ferdigheter for kodekvalitet, UI rammer, sikkerhetsgjennomgang og fasebygging. | Bruk `references/` så tunge detaljer kun lastes inn når oppgaven faktisk treffer. |
| Kort plan før kode (`feature-slice` eller Plan Mode) | **Alltid med på nye funksjoner.** Stopp og godkjenn en kort plan før agenten endrer filer, og bygg i smale commits. | Små tekstfikser og åpenbare enkeltlinjer tar du direkte uten trefaset seremoni. |
| Lokale hooks (`PreToolUse` og `Stop`) og GitHub Actions | **Alltid med.** Blokkér destruktive terminalkommandoer (`git reset --hard`, `git push --force`) med `PreToolUse`, og tving grønn `npm test` og Prettier i `Stop` hook og CI. | I Kapittel 3 lagde vi `copy-guard` som en enkel første øvelse i exit koder, men på jobb kobler du hooks og CI rett på prosjektets faktiske tester, formatering, ESLint og typesjekk. |
| Uavhengig kontroll av rå `git diff` (`proof-verify`) | **Bruk før Pull Request og på følsom kode** (autentisering, betaling, tilgangskontroll og datamodell). | I enkeltprosjekter kan kontrolløkten gjerne lese reglene rett fra `AGENTS.md`. En separat `proof.json` er mest nyttig når en felles CI sjekk deles på tvers av mange repoer. |
| Prosjektskanner og `project.manifest.json` (`discover.js`) | **Kan trygt sløyfes i vanlige enkeltrepoer.** Moderne agenter leser en vanlig `package.json` eller `tsconfig.json` direkte på et øyeblikk. | Hent frem mønsteret når du jobber i store monorepoer med mange ulike pakker, eller mot eksterne datavarehus og skjemaer som agenten ikke ser lokalt. |
| `ARCHITECTURE.md` og `docs/adr.md` (`ADR`) | **Alltid verdt de 30 minuttene det tar.** Gir både nye kolleger og ferske agentøkter raskt overblikk over moduler og hvorfor sentrale valg ble tatt. | Oppdater kun når modulstruktur, sikkerhet eller lagring endres, aldri på vanlige hverdagscommits. |

## Primærkilder per kapittel

### Kontekstvinduet og hvorfor lange chatter sprekker (Kapittel 1)

- **Nelson F. Liu mfl. (Stanford University og UC Berkeley, TACL 2024)** i forskningsartikkelen [Lost in the Middle](https://arxiv.org/abs/2307.03172) dokumenterer hvordan språkmodeller mister taket på regler og fakta som havner midt i lange kontekster, selv i modeller med store kontekstvinduer.
- **Anthropic Engineering** i guidene [Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices) og [Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) beskriver praksisen med korte økter, slanke prosjektfiler og arbeidsflyten *Explore, Plan, Code, Commit*.
- **Birgitta Böckeler (Thoughtworks / MartinFowler.com)** i artikkelen [Context Engineering for Coding Agents](https://martinfowler.com/articles/exploring-gen-ai/context-engineering-coding-agents.html) gjennomgår hvordan strukturerte instrukser, ferdigheter og smale oppgaver styrer kodeagenter i profesjonelle team.

### Åpne standarder for `AGENTS.md` og `SKILL.md` (Kapittel 2)

- **AGENTS.md standarden** på [agents.md](https://agents.md/) (opprinnelig lansert av OpenAI og videreført under Linux Foundation sin *Agentic AI Foundation* sammen med Anthropic og Block) definerer en verktøyuavhengig konvensjon for maskinlesbare prosjektregler på tvers av kodeagenter.
- **Agent Skills spesifikasjonen** på [agentskills.io](https://agentskills.io/specification) (opprinnelig utviklet av Anthropic og donert som åpen standard til *Agentic AI Foundation*) definerer mappestrukturen `.agents/skills/<navn>/SKILL.md` med gradvis innlasting (*progressive disclosure*), `scripts/` og `references/`.
- **Andrea Griffiths (GitHub) og Shishir Tewari (Procore)** i guiden [Build once, run on any agent](https://github.blog/ai-and-ml/github-copilot/build-once-run-on-any-agent-a-practical-guide-to-agent-skills/) på GitHub Blog viser hvordan ingeniørteam bygger flyttbare ferdigheter som kjører på tvers av GitHub Copilot, Claude Code og Cursor.

### Deterministiske skript og uavhengig diff kontroll (Kapittel 3)

- **Andrea Griffiths (Senior Developer Advocate hos GitHub)** sitt åpne prosjekt [AndreaGriffiths11/proof-agent](https://github.com/AndreaGriffiths11/proof-agent) introduserer mønsteret der arbeideragenten og kontrollagenten holdes strengt adskilt, slik at kontrolløkten kun vurderer rå `git diff` og returnerer `PASS`, `FAIL` eller `PARTIAL` med konkrete fil og linjereferanser.
- **Anthropic Engineering** i artikkelen [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) beskriver arkitekturmønsteret *Evaluator Optimizer*, der en separat vurderingsinstans kontrollerer resultatet uten å farges av generatorens egne forklaringer.
- **Yosmel Chiang** sitt åpne ferdighetsbibliotek [yosang/skills](https://github.com/yosang/skills) (`grounded-audits`, `lean-architecture`, `ui-craft` og `natural-copy`) dokumenterer praktiske regler mot oppdiktede pirkefeil under kodegjennomgang (*Zero Findings Is a Valid Outcome*).

### Manifeststyrt kartlegging og bygging i korte faser (Kapittel 4)

- **Shishir Tewari (Senior Data Engineering Manager hos Procore)** sitt åpne rammeverk [tewarishishir/dataforge](https://github.com/tewarishishir/dataforge) viser hvordan prosjektspesifikke fakta og skjemadata kan skilles ut i en egen manifestfil slik at selve byggeferdighetene forblir 100 prosent gjenbrukbare på tvers av miljøer.
- **Dan North** i ingeniørartikkelen [Spike and Stabilize](https://dannorth.net/blog/on-craftsmanship/) beskriver arbeidsformen med å bygge en smal, vertikal skive ende til ende og deretter stabilisere med tester og opprydding i små steg.

### Lokale Lifecycle Hooks og automatisk kontroll i CI (Kapittel 5)

- **Anthropic dokumentasjon** for [Claude Code Hooks](https://docs.anthropic.com/en/docs/claude-code/hooks) dokumenterer livssyklushendelser som `PreToolUse`, `PostToolUse` og `Stop` for deterministisk blokkering av farlige kommandoer og tvungen testkjøring før avslutning.
- **Visual Studio Code dokumentasjon** for [Agent Hooks i GitHub Copilot](https://code.visualstudio.com/docs/copilot/customization/hooks) dokumenterer hvordan editorer skanner og kjører lokale hooks automatisk i et åpent workspace.
- **Corridor** sin tekniske oversikt [Guide to Hooks](https://www.corridor.dev/learn/hooks) sammenligner sikkerhetsvakter og stoppflagget mot evige løkker på tvers av moderne kodeagenter.

### Teknisk eierskap med `ARCHITECTURE.md` og `ADR` (Kapittel 6)

- **Alex Kladov (`matklad`, opphavsmannen til `rust-analyzer`)** i klassikeren [ARCHITECTURE.md](https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html) (2021) forklarer hvordan et kort dokument i prosjektroten bør kartlegge grovmaskede moduler, dataflyt og faste arkitekturgrenser uten skjøre linjenumre som fort utdateres.
- **Michael Nygard (Cognitect)** i originalartikkelen [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) (2011) introduserte **Architecture Decision Records (ADR)** som korte, versjonsstyrte notater med status, kontekst, beslutning og konsekvenser i kildekoden.
