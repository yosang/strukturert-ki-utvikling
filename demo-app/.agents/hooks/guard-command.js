const fs = require("fs");

const input = JSON.parse(fs.readFileSync(0, "utf8") || "{}");
const cmd = input?.toolCall?.args?.CommandLine || "";

const FORBIDDEN =
    /\bgit\s+push\b.*(?:\s--force(?![-\w])|\s-f\b)|\bgit\s+reset\s+--hard\b|\brm\s+-rf\b/i;

if (FORBIDDEN.test(cmd)) {
    console.log(
        JSON.stringify({
            decision: "deny",
            reason: `Blokkert av sikkerhetsvakt. Destruktiv kommando er ikke tillatt (${cmd.trim()}).`,
        }),
    );
    process.exit(0);
}

console.log(JSON.stringify({ decision: "allow" }));
