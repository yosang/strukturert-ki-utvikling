const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 4000;

let nextId = 3;
const tasks = [
    { id: 1, title: "Sett opp prosjektregler i AGENTS.md", done: true },
    { id: 2, title: "Bygg mekanisk sjekkskript i Node", done: false },
];

/**
 * Leser og tolker JSON body fra en innkommende HTTP forespørsel.
 * @param {http.IncomingMessage} req
 * @returns {Promise<Record<string, unknown>>}
 */
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let raw = "";
        req.on("data", (chunk) => {
            raw += chunk;
        });
        req.on("end", () => {
            if (!raw) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(raw));
            } catch (err) {
                reject(err);
            }
        });
        req.on("error", reject);
    });
}

const server = http.createServer(async (req, res) => {
        const url = new URL(req.url || "/", "http://localhost");

        if (url.pathname === "/api/tasks" && req.method === "GET") {
            const status = url.searchParams.get("status");
            const filtered =
                status === "active"
                    ? tasks.filter((t) => !t.done)
                    : status === "completed"
                      ? tasks.filter((t) => t.done)
                      : tasks;
            res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ tasks: filtered }));
            return;
        }

        if (url.pathname === "/api/tasks" && req.method === "POST") {
            let body;
            try {
                body = await readJsonBody(req);
            } catch {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ error: "Ugyldig JSON" }));
                return;
            }

            const title = typeof body.title === "string" ? body.title.trim() : "";
            if (!title) {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ error: "Tittel er påkrevd" }));
                return;
            }

            const created = { id: nextId++, title, done: false };
            tasks.push(created);
            res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ task: created }));
            return;
        }

        const itemMatch = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
        if (itemMatch && req.method === "PATCH") {
            const id = Number(itemMatch[1]);
            const task = tasks.find((t) => t.id === id);
            if (!task) {
                res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ error: "Oppgave ikke funnet" }));
                return;
            }

            let body = {};
            try {
                body = await readJsonBody(req);
            } catch {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ error: "Ugyldig JSON" }));
                return;
            }

            task.done = typeof body.done === "boolean" ? body.done : !task.done;
            res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ task }));
            return;
        }

        if (itemMatch && req.method === "DELETE") {
            const id = Number(itemMatch[1]);
            const index = tasks.findIndex((t) => t.id === id);
            if (index === -1) {
                res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ error: "Oppgave ikke funnet" }));
                return;
            }

            tasks.splice(index, 1);
            res.writeHead(204);
            res.end();
            return;
        }

        if (url.pathname === "/api/admin/export" && req.method === "GET") {
            const expectedToken = process.env.ADMIN_TOKEN;
            const token = req.headers["x-admin-token"];
            if (!expectedToken || token !== expectedToken) {
                res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ error: "Mangler gyldig tilgang" }));
                return;
            }
            res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ exportedAt: new Date().toISOString(), count: tasks.length }));
            return;
        }

        if (url.pathname === "/" || url.pathname === "/index.html") {
            const html = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            res.end(html);
            return;
        }

        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Ikke funnet");
});

server.listen(PORT, () => {
  console.log(`Demo app kjører på http://localhost:${PORT}`);
});
