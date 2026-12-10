const { execFileSync } = require("child_process");
const fs = require("fs");

const input = JSON.parse(fs.readFileSync(0, "utf8") || "{}");

if (input.continuationActive) {
    console.log(JSON.stringify({ decision: "done" }));
    process.exit(0);
}

try {
    execFileSync("node", ["skills/copy-guard/scripts/check-copy.js", ".."], {
        encoding: "utf8",
    });

    console.log(JSON.stringify({ decision: "done" }));
} catch (err) {
    const details = (err.stdout || err.stderr || "").trim();

    console.log(
        JSON.stringify({
            decision: "continue",
            reason: `check-copy.js fant regelbrudd som må rettes før du avslutter:\n${details}`,
        })
    );
}
