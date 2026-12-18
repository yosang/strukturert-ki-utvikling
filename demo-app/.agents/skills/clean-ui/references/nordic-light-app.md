# Oppsett nordic-light-app

Referanseprosjekt i lys drakt, et rolig verktøygrensesnitt med akromatisk rammeverk der farger er strengt reservert til reelle statussignaler.

## Bruksområde

Bruk til daglige verktøyapper som skal oppleves rene, rolige og presise uten pynt.

## Typografi

- Bruk `Inter` (`400` til `800`) konsekvent på alle overskrifter, etiketter, knapper og tall.
- Sett `font-variant-numeric: tabular-nums` og tett spredning (`-0.025em` til `-0.03em`) på måleverdier, temperaturer, priser, klokker og tabeller.

## Fargevariabler

```css
:root {
    --bg-main: #f5f5f4;
    --bg-appbar: #f5f5f4;
    --bg-drawer: #fafaf9;
    --bg-card: #ffffff;
    --bg-card-alt: #f0f0ee;
    --border-subtle: rgba(17, 24, 39, 0.09);
    --border-hover: rgba(17, 24, 39, 0.24);
    --text-main: #16181d;
    --text-muted: #6b7280;
    --brand-primary: #16181d;
    --brand-primary-fg: #ffffff;
    --brand-soft: rgba(22, 24, 29, 0.06);
    --status-ok: #15803d;
    --status-warn: #b45309;
    --status-danger: #dc2626;
    --radius-lg: 12px;
    --radius-md: 10px;
    --radius-sm: 6px;
}
```

## Overflater, geometri og rytme

- Bruk `#16181d` på primærknapper, aktive faner, aktive filtre og rammer ved `hover`. Fargelegg aldri menyer eller vanlige infomerker med dekorativ merkevarefarge.
- Reserver grønn (`#15803d`), gulbrun (`#b45309`) og rød (`#dc2626`) utelukkende til ekte tilstandssignaler (tilkoblet, frakoblet, aktiv varme, varsel, feil eller pristopp). Vis nøytral metadata og vanlige `AV` tilstander i rolig grå tekst slik at reelle varsler skiller seg ut med en gang.
- Legg flate `#ffffff` kort på `#f5f5f4` bakgrunn med `1px` ramme (`rgba(17, 24, 39, 0.09)`), null skygger, null bakgrunnsoverganger og `6px` til `12px` hjørneradius.
- Gjenta aldri samme kontroll eller status to steder på samme skjerm (unngå doble filterrader, og vis ikke `AV` eller `PÅ` som stort hovedtall når kortet allerede har en `AV` og `PÅ` bryter). Plasser sekundærlenker nederst i sidemenyen.
