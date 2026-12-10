const assert = require("assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const TEST_PORT = 4123;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function runTests() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "demo-app-test-"));
  const testDataFile = path.join(tmpDir, "tasks.json");

  const server = spawn(process.execPath, ["server.js"], {
    cwd: __dirname,
    env: { ...process.env, PORT: String(TEST_PORT), DATA_FILE: testDataFile },
  });

  await new Promise((resolve, reject) => {
    server.stdout.once("data", resolve);
    server.once("error", reject);
  });

  try {
    const tasksRes = await fetch(`${BASE_URL}/api/tasks`);
    assert.equal(tasksRes.status, 200);
    const body = await tasksRes.json();
    assert.equal(Array.isArray(body.tasks), true);

    const goodPost = await fetch(`${BASE_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Lagret på disk" }),
    });
    assert.equal(goodPost.status, 201);
    const created = (await goodPost.json()).task;
    assert.equal(fs.existsSync(testDataFile), true);

    const patchRes = await fetch(`${BASE_URL}/api/tasks/${created.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: true }),
    });
    assert.equal(patchRes.status, 200);

    const activeRes = await fetch(`${BASE_URL}/api/tasks?status=active`);
    const activeBody = await activeRes.json();
    assert.equal(activeBody.tasks.every((t) => !t.done), true);

    const delRes = await fetch(`${BASE_URL}/api/tasks/${created.id}`, {
        method: "DELETE",
    });
    assert.equal(delRes.status, 204);

    const adminRes = await fetch(`${BASE_URL}/api/admin/export`);
    assert.equal(adminRes.status, 401);

    console.log("Alle tester i demo-app bestod.");
  } finally {
    server.kill();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
