const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 4000;
const DATA_FILE = process.env.DATA_FILE
    ? path.resolve(process.env.DATA_FILE)
    : path.join(__dirname, "data", "tasks.json");
const PUBLIC_DIR = path.join(__dirname, "public");
const VALID_PRIORITIES = new Set(["lav", "middels", "høy"]);
const DEFAULT_PRIORITY = "middels";
const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
};

/**
 * Normaliserer en oppgave slik at eldre data uten priority og category fungerer.
 *
 * @param {object} raw
 * @returns {{ id: number, title: string, done: boolean, priority: string, category: string }}
 */
function normalizeTask(raw) {
    const priority =
        typeof raw?.priority === "string" && VALID_PRIORITIES.has(raw.priority)
            ? raw.priority
            : DEFAULT_PRIORITY;
    const category = typeof raw?.category === "string" ? raw.category.trim() : "";

    return {
        id: raw.id,
        title: raw.title,
        done: Boolean(raw.done),
        priority,
        category,
    };
}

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
        return parsed.map(normalizeTask);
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

/**
 * Filtrerer oppgavelisten på status, prioritet, kategori og søketekst.
 *
 * @param {Array<{ id: number, title: string, done: boolean, priority: string, category: string }>} list
 * @param {{ status: string, priority: string, category: string, q: string }} filters
 * @returns {{ tasks?: Array<object>, error?: string }}
 */
function filterTasks(list, { status, priority, category, q }) {
    let result = filterTasksByStatus(list, status);
    if (result === null) {
        return { error: "Ugyldig statusfilter. Bruk all, active eller done" };
    }

    if (priority && priority !== "all") {
        if (!VALID_PRIORITIES.has(priority)) {
            return { error: "Ugyldig prioritetsfilter. Bruk lav, middels eller høy" };
        }
        result = result.filter((task) => task.priority === priority);
    }

    if (category && category !== "all") {
        const needle = category.toLowerCase();
        result = result.filter((task) => task.category.toLowerCase() === needle);
    }

    if (q) {
        const query = q.toLowerCase();
        result = result.filter(
            (task) =>
                task.title.toLowerCase().includes(query) ||
                task.category.toLowerCase().includes(query),
        );
    }

    return { tasks: result };
}

/**
 * Beregner enkle nøkkeltall for hele oppgavelisten.
 *
 * @param {Array<{ done: boolean, priority: string }>} list
 * @returns {{ total: number, active: number, done: number, highPriority: number }}
 */
function computeStats(list) {
    let done = 0;
    let highPriority = 0;

    for (const task of list) {
        if (task.done) {
            done += 1;
        } else if (task.priority === "høy") {
            highPriority += 1;
        }
    }

    return { total: list.length, active: list.length - done, done, highPriority };
}

/**
 * Returnerer sorterte, unike kategorier som er i bruk.
 *
 * @param {Array<{ category: string }>} list
 * @returns {string[]}
 */
function getCategories(list) {
    const unique = new Set();
    for (const task of list) {
        if (task.category) {
            unique.add(task.category);
        }
    }
    return [...unique].sort((a, b) => a.localeCompare(b, "nb"));
}

/**
 * Validerer og leser ut lovlige oppdateringsfelt for PATCH /api/tasks/:id.
 *
 * @param {object} data
 * @returns {{ updates?: object, error?: string }}
 */
function parseTaskUpdates(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return { error: "Ugyldig JSON-objekt" };
    }

    const updates = {};

    if (data.done !== undefined) {
        if (typeof data.done !== "boolean") {
            return { error: "Feltet done må være en boolsk verdi" };
        }
        updates.done = data.done;
    }

    if (data.title !== undefined) {
        if (typeof data.title !== "string" || !data.title.trim()) {
            return { error: "Feltet title må være en tekst som ikke er tom" };
        }
        updates.title = data.title.trim();
    }

    if (data.priority !== undefined) {
        if (typeof data.priority !== "string" || !VALID_PRIORITIES.has(data.priority)) {
            return { error: "Feltet priority må være lav, middels eller høy" };
        }
        updates.priority = data.priority;
    }

    if (data.category !== undefined) {
        if (typeof data.category !== "string") {
            return { error: "Feltet category må være en tekst" };
        }
        updates.category = data.category.trim();
    }

    if (Object.keys(updates).length === 0) {
        return { error: "Minst ett gyldig felt må sendes inn" };
    }

    return { updates };
}

/**
 * Leverer en statisk fil fra public/ med beskyttelse mot mappevandring.
 *
 * @param {string} pathname
 * @param {http.ServerResponse} res
 * @returns {boolean}
 */
function serveStaticFile(pathname, res) {
    let decoded;
    try {
        decoded = decodeURIComponent(pathname);
    } catch {
        return false;
    }

    const relativePath = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
    const resolved = path.resolve(PUBLIC_DIR, relativePath);

    if (!resolved.startsWith(PUBLIC_DIR + path.sep)) {
        return false;
    }

    const contentType = MIME_TYPES[path.extname(resolved)];
    if (!contentType) {
        return false;
    }

    try {
        const stat = fs.statSync(resolved);
        if (!stat.isFile()) {
            return false;
        }
        const content = fs.readFileSync(resolved, "utf8");
        res.writeHead(200, { "Content-Type": contentType });
        res.end(content);
        return true;
    } catch {
        return false;
    }
}

const server = http.createServer((req, res) => {
    const requestUrl = new URL(req.url || "/", "http://localhost");

    if (requestUrl.pathname === "/api/tasks" && req.method === "GET") {
        const filters = {
            status: (requestUrl.searchParams.get("status") || "").trim(),
            priority: (requestUrl.searchParams.get("priority") || "").trim(),
            category: (requestUrl.searchParams.get("category") || "").trim(),
            q: (requestUrl.searchParams.get("q") || "").trim(),
        };
        const { tasks: filteredTasks, error } = filterTasks(tasks, filters);

        if (error) {
            res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify({ error }));
        }

        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        return res.end(
            JSON.stringify({
                tasks: filteredTasks,
                stats: computeStats(tasks),
                categories: getCategories(tasks),
            }),
        );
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

            let priority = DEFAULT_PRIORITY;
            if (data?.priority !== undefined) {
                if (typeof data.priority !== "string" || !VALID_PRIORITIES.has(data.priority)) {
                    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                    return res.end(
                        JSON.stringify({ error: "Feltet priority må være lav, middels eller høy" }),
                    );
                }
                priority = data.priority;
            }

            let category = "";
            if (data?.category !== undefined) {
                if (typeof data.category !== "string") {
                    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                    return res.end(JSON.stringify({ error: "Feltet category må være en tekst" }));
                }
                category = data.category.trim();
            }

            const nextId = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
            const newTask = { id: nextId, title, done: false, priority, category };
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

            const { updates, error } = parseTaskUpdates(data);
            if (error) {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ error }));
            }

            const previous = { ...task };
            Object.assign(task, updates);
            try {
                saveTasks(tasks);
            } catch {
                Object.assign(task, previous);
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

    if (req.method === "GET" && serveStaticFile(requestUrl.pathname, res)) {
        return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Ikke funnet");
});

server.listen(PORT, () => {
    console.log(`Demo app kjører på http://localhost:${PORT}`);
});
