import assert from "node:assert/strict";
import { createServer } from "./server.js";

const server = createServer();
await new Promise((resolve) => server.listen(0, resolve));
const { port } = server.address();

try {
  const tasksRes = await fetch(`http://127.0.0.1:${port}/api/tasks`);
  assert.equal(tasksRes.status, 200);
  const body = await tasksRes.json();
  assert.equal(Array.isArray(body.tasks), true);

  const adminRes = await fetch(`http://127.0.0.1:${port}/api/admin/export`);
  assert.equal(adminRes.status, 401);

  console.log("Alle tester i demo-app bestod.");
} finally {
  server.close();
}
