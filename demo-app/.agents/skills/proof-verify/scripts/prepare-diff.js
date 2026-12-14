const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const targetRepo = process.argv[2] || ".";
const configPath = process.argv[3];

function runGit(args) {
    return execFileSync("git", args, {
        cwd: path.resolve(targetRepo),
        encoding: "utf8",
    }).trim();
}

const trackedRaw = runGit(["diff", "HEAD", "--name-only", "--", "."]);
const untrackedRaw = runGit(["ls-files", "--others", "--exclude-standard", "."]);
const untrackedFiles = untrackedRaw ? untrackedRaw.split(/\r?\n/) : [];
const changedFiles = [...(trackedRaw ? trackedRaw.split(/\r?\n/) : []), ...untrackedFiles];

const untrackedDiffs = untrackedFiles.map((file) => {
    const content = fs.readFileSync(path.resolve(targetRepo, file), "utf8");
    const addedLines = content
        .split(/\r?\n/)
        .map((line) => `+${line}`)
        .join("\n");
    return `diff --git a/${file} b/${file}\nnew file\n--- /dev/null\n+++ b/${file}\n${addedLines}`;
});

const diffText = [runGit(["diff", "HEAD", "--", "."]), ...untrackedDiffs]
    .filter(Boolean)
    .join("\n\n");

if (changedFiles.length === 0) {
    console.log("Ingen ucommitede endringer funnet i arbeidsmappen.");
    process.exit(0);
}

let config = {
    project: path.basename(path.resolve(targetRepo)),
    thresholds: { minFilesChanged: 3, alwaysVerify: [] },
    rules: [],
};

if (configPath && fs.existsSync(configPath)) {
    config = JSON.parse(fs.readFileSync(configPath, "utf8"));
}

const sensitiveHits = changedFiles.filter((file) =>
    config.thresholds.alwaysVerify.some((pattern) => file.includes(pattern)),
);

const shouldVerify =
    changedFiles.length >= config.thresholds.minFilesChanged || sensitiveHits.length > 0;

console.log("# KONTROLLPAKKE FOR UAVHENGIG VERIFISERING");
console.log("");
console.log(`Prosjekt: ${config.project}`);
console.log(`Antall endrede filer: ${changedFiles.length}`);
console.log(`Kritiske treff: ${sensitiveHits.length > 0 ? sensitiveHits.join(", ") : "Ingen"}`);
console.log(`Anbefalt kontroll: ${shouldVerify ? "PÅKREVD" : "VALGFRI"}`);
console.log("");
console.log("## Endrede filer");

for (const file of changedFiles) {
    console.log(`- ${file}`);
}

if (config.rules.length > 0) {
    console.log("");
    console.log("## Regler som skal sjekkes");

    for (const rule of config.rules) {
        console.log(`- ${rule}`);
    }
}

console.log("");
console.log("## Faktisk git diff");
console.log("```diff");
console.log(diffText);
console.log("```");
