const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const input = JSON.parse(fs.readFileSync(0, "utf8") || "{}");

if (
    input.continuationActive ||
    (input.terminationReason && input.terminationReason !== "NO_TOOL_CALL")
) {
    console.log(JSON.stringify({ decision: "done" }));
    process.exit(0);
}

const projectDir = path.resolve(__dirname, "../..");
const prettierBin = path.join(projectDir, "node_modules", "prettier", "bin", "prettier.cjs");

try {
    execFileSync(process.execPath, ["test.js"], { cwd: projectDir, encoding: "utf8" });
    execFileSync(process.execPath, [prettierBin, "--check", "."], {
        cwd: projectDir,
        encoding: "utf8",
    });

    console.log(JSON.stringify({ decision: "done" }));
} catch (err) {
    const details = ((err.stdout || "") + "\n" + (err.stderr || "")).trim();

    console.log(
        JSON.stringify({
            decision: "continue",
            reason: `Kvalitetsporten feilet (tester eller Prettier). Rett opp før du avslutter:\n${details}`,
        }),
    );
}
