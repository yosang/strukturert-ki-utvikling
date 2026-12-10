const fs = require("fs");
const path = require("path");

const buildId = process.argv[2];
const nextPhase = Number(process.argv[3]);

if (!buildId || !Number.isInteger(nextPhase) || nextPhase < 2) {
    console.error("Bruk: node verify-phase.js <build-id> <fase-nummer-fra-2>");
    process.exit(2);
}

const statePath = path.resolve(".build-state", `${buildId}.json`);

if (!fs.existsSync(statePath)) {
    console.error(`STOPP. Fant ingen tilstandsfil for "${buildId}". Kjør Fase 1 først.`);
    process.exit(1);
}

const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
const requiredPhase = nextPhase - 1;
const completed = Array.isArray(state.completedPhases) ? state.completedPhases : [];

if (!completed.includes(requiredPhase)) {
    console.error(
        `STOPP. Kan ikke starte Fase ${nextPhase} fordi Fase ${requiredPhase} ikke er markert som fullført i ${statePath}.`
    );
    process.exit(1);
}

console.log(`PASS. Klar for Fase ${nextPhase} på "${buildId}".`);
process.exit(0);
