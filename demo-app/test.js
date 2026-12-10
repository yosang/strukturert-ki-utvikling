const assert = require("assert/strict");
const { spawn } = require("child_process");

const TEST_PORT = 4123;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function runTests() {
  const server = spawn(process.execPath, ["server.js"], {
    cwd: __dirname,
    env: { ...process.env, PORT: String(TEST_PORT) },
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

    const adminRes = await fetch(`${BASE_URL}/api/admin/export`);
    assert.equal(adminRes.status, 401);

    console.log("Alle tester i demo-app bestod.");
  } finally {
    server.kill();
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
