# Regler for HTML og CSS i denne mappen

Bygg ren, semantisk HTML og modulær CSS uten JavaScript eller eksterne rammeverk.

## Arkitektur og struktur

- `index.html` skal kun lenke til `css/styles.css`. Ingen inline `style=""` attributter eller `<style>` blokker.
- `css/styles.css` skal kun inneholde `@import url(...)` linjer, ingen direkte CSS regler.
- Legg grunnmuren (`variables.css`, `reset.css` og `layout.css`) i `css/imports/`, og del opp komponenter i egne CSS filer under `css/`.
- Samle farger, avstander og avrunding som CSS variabler i `:root` i `variables.css` og bruk dem konsekvent.
- Skriv mobile first og responsiv CSS, inkludert en enkel navigasjon som fungerer på både mobil og desktop uten JavaScript.
