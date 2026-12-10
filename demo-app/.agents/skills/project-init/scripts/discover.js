const fs = require("fs");
const path = require("path");

const targetDir = process.argv[2];

if (!targetDir) {
    console.error("Bruk: node discover.js <prosjektmappe> [output-fil]");
    process.exit(2);
}

const root = path.resolve(targetDir);
const pkgPath = path.join(root, "package.json");

if (!fs.existsSync(pkgPath)) {
    console.error(`Fant ingen package.json i ${root}`);
    process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const scripts = pkg.scripts || {};
const deps = {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {}),
};

const topEntries = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((e) => !["node_modules", ".git", ".next"].includes(e.name))
    .map((e) => (e.isDirectory() ? `${e.name}/` : e.name))
    .sort();

const framework = deps.next
    ? "nextjs"
    : deps.react
        ? "react"
        : deps.express
            ? "express"
            : "node-builtin";

const language = fs.existsSync(path.join(root, "tsconfig.json")) ? "typescript" : "javascript";

const manifest = {
    manifestVersion: "1.0",
    project: {
        name: pkg.name || path.basename(root),
        rootDir: targetDir,
        language,
        framework,
    },
    commands: {
        dev: scripts.dev ? "npm run dev" : null,
        build: scripts.build ? "npm run build" : null,
        format: scripts.format ? "npm run format" : null,
        test: scripts.test ? "npm test" : null,
        typecheck: scripts.typecheck ? "npm run typecheck" : null,
        lint: scripts.lint ? "npm run lint" : null,
    },
    structure: topEntries,
};

const outputPath = process.argv[3];
const json = JSON.stringify(manifest, null, 2);

if (outputPath) {
    fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outputPath), `${json}\n`, "utf8");
    console.log(`Skrev manifest til ${outputPath}`);
} else {
    console.log(json);
}
