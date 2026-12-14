const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 4000;

const tasks = [
    { id: 1, title: "Sett opp prosjektregler i AGENTS.md", done: true },
    { id: 2, title: "Bygg mekanisk sjekkskript i Node", done: false },
];

/**
 * Leser ut en gyldig oppgave-ID fra en /api/tasks/:id sti.
 *
 * @param {string} url
 * @returns {number | null}
 */
function parseTaskId(url) {
    const match = /^\/api\/tasks\/(\d+)$/.exec(url);
    if (!match) {
        return null;
    }

    const id = Number(match[1]);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

const server = http.createServer((req, res) => {
    if (req.url === "/api/tasks" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        return res.end(JSON.stringify({ tasks }));
    }

    if (req.url === "/api/tasks" && req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });
        req.on("end", () => {
            let data;
            try {
                data = body ? JSON.parse(body) : {};
            } catch {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ error: "Ugyldig JSON" }));
            }

            const title = typeof data?.title === "string" ? data.title.trim() : "";
            if (!title) {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ error: "Feltet title mangler" }));
            }

            const nextId = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
            const newTask = { id: nextId, title, done: false };
            tasks.push(newTask);

            res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify(newTask));
        });
        return;
    }

    if (req.url && req.url.startsWith("/api/tasks/") && req.method === "PATCH") {
        const id = parseTaskId(req.url);
        const task = id === null ? null : tasks.find((t) => t.id === id);

        if (!task) {
            res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify({ error: "Oppgave ikke funnet" }));
        }

        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });
        req.on("end", () => {
            let data;
            try {
                data = body ? JSON.parse(body) : {};
            } catch {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ error: "Ugyldig JSON" }));
            }

            if (typeof data?.done !== "boolean") {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ error: "Feltet done må være en boolsk verdi" }));
            }

            task.done = data.done;

            res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify(task));
        });
        return;
    }

    if (req.url && req.url.startsWith("/api/tasks/") && req.method === "DELETE") {
        const id = parseTaskId(req.url);
        const index = id === null ? -1 : tasks.findIndex((t) => t.id === id);

        if (index === -1) {
            res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify({ error: "Oppgave ikke funnet" }));
        }

        tasks.splice(index, 1);

        res.writeHead(204);
        return res.end();
    }

    if (req.url === "/api/admin/export" && req.method === "GET") {
        const expectedToken = process.env.ADMIN_TOKEN;
        const token = req.headers["x-admin-token"];

        if (!expectedToken || token !== expectedToken) {
            res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify({ error: "Mangler gyldig tilgang" }));
        }

        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        return res.end(
            JSON.stringify({ exportedAt: new Date().toISOString(), count: tasks.length }),
        );
    }

    if (req.url === "/" || req.url === "/index.html") {
        const html = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");

        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });

        return res.end(html);
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Ikke funnet");
});

server.listen(PORT, () => {
    console.log(`Demo app kjører på http://localhost:${PORT}`);
});
