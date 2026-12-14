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

        const createRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: "  Ny oppgave  " }),
        });
        assert.equal(createRes.status, 201);
        const createdTask = await createRes.json();
        assert.equal(createdTask.id, 3);
        assert.equal(createdTask.title, "Ny oppgave");
        assert.equal(createdTask.done, false);

        const afterCreateRes = await fetch(`${BASE_URL}/api/tasks`);
        const afterCreateBody = await afterCreateRes.json();
        assert.equal(
            afterCreateBody.tasks.some((t) => t.id === 3 && t.title === "Ny oppgave"),
            true,
        );

        const missingTitleRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        assert.equal(missingTitleRes.status, 400);

        const blankTitleRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: "   " }),
        });
        assert.equal(blankTitleRes.status, 400);

        const invalidJsonRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{ugyldig",
        });
        assert.equal(invalidJsonRes.status, 400);

        const deleteRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "DELETE",
        });
        assert.equal(deleteRes.status, 204);
        assert.equal(await deleteRes.text(), "");

        const afterDeleteRes = await fetch(`${BASE_URL}/api/tasks`);
        const afterDeleteBody = await afterDeleteRes.json();
        assert.equal(
            afterDeleteBody.tasks.some((t) => t.id === createdTask.id),
            false,
        );

        const deleteAgainRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "DELETE",
        });
        assert.equal(deleteAgainRes.status, 404);
        const deleteAgainBody = await deleteAgainRes.json();
        assert.equal(typeof deleteAgainBody.error, "string");

        const deleteMissingRes = await fetch(`${BASE_URL}/api/tasks/999`, {
            method: "DELETE",
        });
        assert.equal(deleteMissingRes.status, 404);

        const deleteInvalidIdRes = await fetch(`${BASE_URL}/api/tasks/abc`, {
            method: "DELETE",
        });
        assert.equal(deleteInvalidIdRes.status, 404);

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
