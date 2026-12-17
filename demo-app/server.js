const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 4000;
const DATA_FILE = process.env.DATA_FILE
    ? path.resolve(process.env.DATA_FILE)
    : path.join(__dirname, "data", "tasks.json");

/**
 * Leser oppgaver fra JSON-filen på disk. Returnerer tom liste hvis filen ikke finnes.
 *
 * @returns {Array<{ id: number, title: string, done: boolean }>}
 */
function loadTasks() {
    try {
        const raw = fs.readFileSync(DATA_FILE, "utf8");
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            throw new Error("Oppgavefilen må inneholde en JSON-liste");
        }
        return parsed;
    } catch (err) {
        if (err && err.code === "ENOENT") {
            return [];
        }
        throw err;
    }
}

/**
 * Lagrer oppgavelisten til disk og oppretter manglende foreldremappe ved behov.
 *
 * @param {Array<{ id: number, title: string, done: boolean }>} taskList
 */
function saveTasks(taskList) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, `${JSON.stringify(taskList, null, 4)}\n`, "utf8");
}

const tasks = loadTasks();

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

/**
 * Filtrerer oppgavelisten basert på gyldig statusverdi (all, active eller done).
 *
 * @param {Array<{ id: number, title: string, done: boolean }>} list
 * @param {string} status
 * @returns {Array<{ id: number, title: string, done: boolean }> | null}
 */
function filterTasksByStatus(list, status) {
    if (!status || status === "all") {
        return list;
    }

    if (status === "active") {
        return list.filter((task) => !task.done);
    }

    if (status === "done") {
        return list.filter((task) => task.done);
    }

    return null;
}

const server = http.createServer((req, res) => {
    const requestUrl = new URL(req.url || "/", "http://localhost");

    if (requestUrl.pathname === "/api/tasks" && req.method === "GET") {
        const status = (requestUrl.searchParams.get("status") || "").trim();
        const filteredTasks = filterTasksByStatus(tasks, status);

        if (filteredTasks === null) {
            res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(
                JSON.stringify({ error: "Ugyldig statusfilter. Bruk all, active eller done" }),
            );
        }

        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        return res.end(JSON.stringify({ tasks: filteredTasks }));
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
            try {
                saveTasks([...tasks, newTask]);
            } catch {
                res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ error: "Kunne ikke lagre oppgaver" }));
            }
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

            const previousDone = task.done;
            task.done = data.done;
            try {
                saveTasks(tasks);
            } catch {
                task.done = previousDone;
                res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ error: "Kunne ikke lagre oppgaver" }));
            }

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

        const nextTasks = tasks.filter((_, i) => i !== index);
        try {
            saveTasks(nextTasks);
        } catch {
            res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify({ error: "Kunne ikke lagre oppgaver" }));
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
