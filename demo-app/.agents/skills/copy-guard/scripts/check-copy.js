const fs = require("fs");
const path = require("path");

const ALLOWED_EXTENSIONS = new Set([".md", ".html", ".txt"]);
const IGNORED_DIRS = new Set(["node_modules", ".git", ".agents", ".build-state"]);

function collectFiles(targetPath) {
    const stat = fs.statSync(targetPath);

    if (stat.isFile()) {
        return [targetPath];
    }

    const results = [];

    for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
        if (IGNORED_DIRS.has(entry.name)) continue;

        const fullPath = path.join(targetPath, entry.name);

        if (entry.isDirectory()) {
            results.push(...collectFiles(fullPath));
        } else if (ALLOWED_EXTENSIONS.has(path.extname(entry.name))) {
            results.push(fullPath);
        }
    }

    return results;
}

function checkFile(filePath) {
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    const findings = [];

    let inCodeBlock = false;

    lines.forEach((line, index) => {
        const lineNumber = index + 1;

        if (line.trim().startsWith("```")) {
            inCodeBlock = !inCodeBlock;
            return;
        }

        if (inCodeBlock) return;

        const proseLine = line.replace(/`[^`]*`/g, "");

        if (proseLine.includes("—") || proseLine.includes("–")) {
            findings.push({
                filePath,
                lineNumber,
                rule: "Inneholder tankestrek",
                text: line.trim(),
            });
        }

        if (proseLine.includes("·")) {
            findings.push({
                filePath,
                lineNumber,
                rule: "Inneholder midtpunkt",
                text: line.trim(),
            });
        }

        const isMarkdownHeading = /^#{1,6}\s+.*:/.test(line);
        const isHtmlHeading = /<h[1-6][^>]*>[^<]*:[^<]*<\/h[1-6]>/i.test(line);

        if (isMarkdownHeading || isHtmlHeading) {
            findings.push({ filePath, lineNumber, rule: "Kolon i overskrift", text: line.trim() });
        }
    });

    return findings;
}

const target = process.argv[2];

if (!target) {
    console.error("Bruk: node check-copy.js <fil-eller-mappe>");
    process.exit(2);
}

const files = collectFiles(path.resolve(target));
const allFindings = files.flatMap(checkFile);

if (allFindings.length > 0) {
    for (const item of allFindings) {
        console.log(`${item.filePath}:${item.lineNumber} [${item.rule}] ${item.text}`);
    }
    console.error(`\nFant ${allFindings.length} regelbrudd.`);
    process.exit(1);
}

console.log(`OK. Sjekket ${files.length} filer uten funn.`);
process.exit(0);
