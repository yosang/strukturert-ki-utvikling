import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;

const tasks = [
  { id: 1, title: "Sett opp prosjektregler i AGENTS.md", done: true },
  { id: 2, title: "Bygg mekanisk sjekkskript i Node", done: false },
];

export function createServer() {
  return http.createServer((req, res) => {
    if (req.url === "/api/tasks" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ tasks }));
      return;
    }

    if (req.url === "/api/admin/export" && req.method === "GET") {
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

    if (req.url === "/" || req.url === "/index.html") {
      const html = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Ikke funnet");
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createServer().listen(PORT, () => {
    console.log(`Demo app kjører på http://localhost:${PORT}`);
  });
}
