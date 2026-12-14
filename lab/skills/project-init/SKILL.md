---
name: project-init
description: >-
  Kartlegger et JavaScript eller TypeScript prosjekt og genererer et ferdig
  prosjektmanifest (project.manifest.json) med kommandoer, rammeverk og
  mappestruktur. Kjør når du starter på et nytt prosjekt eller når manifestet
  mangler eller er utdatert.
---

# project-init

Genererer et nøytralt prosjektmanifest slik at andre ferdigheter slipper å
gjette rammeverk, mappestruktur eller testkommandoer.

## Slik kjører du ferdigheten

1. Kjør skriptet mot prosjektmappen.

```bash
node lab/skills/project-init/scripts/discover.js <prosjektmappe> lab/manifests/<navn>.manifest.json
```

2. Les den genererte filen og vis et kort sammendrag til brukeren.
3. Spør kun om verdier skriptet ikke kan oppdage selv, for eksempel hvilke
   filer som er sikkerhetskritiske.
