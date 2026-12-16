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

        const allFilterRes = await fetch(`${BASE_URL}/api/tasks?status=all`);
        assert.equal(allFilterRes.status, 200);
        const allFilterBody = await allFilterRes.json();
        assert.equal(allFilterBody.tasks.length, body.tasks.length);

        const emptyFilterRes = await fetch(`${BASE_URL}/api/tasks?status=`);
        assert.equal(emptyFilterRes.status, 200);
        const emptyFilterBody = await emptyFilterRes.json();
        assert.equal(emptyFilterBody.tasks.length, body.tasks.length);

        const activeFilterRes = await fetch(`${BASE_URL}/api/tasks?status=active`);
        assert.equal(activeFilterRes.status, 200);
        const activeFilterBody = await activeFilterRes.json();
        assert.equal(activeFilterBody.tasks.length, 1);
        assert.equal(
            activeFilterBody.tasks.every((t) => t.done === false),
            true,
        );

        const doneFilterRes = await fetch(`${BASE_URL}/api/tasks?status=done`);
        assert.equal(doneFilterRes.status, 200);
        const doneFilterBody = await doneFilterRes.json();
        assert.equal(doneFilterBody.tasks.length, 1);
        assert.equal(
            doneFilterBody.tasks.every((t) => t.done === true),
            true,
        );

        const invalidFilterRes = await fetch(`${BASE_URL}/api/tasks?status=ugyldig`);
        assert.equal(invalidFilterRes.status, 400);
        const invalidFilterBody = await invalidFilterRes.json();
        assert.equal(typeof invalidFilterBody.error, "string");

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

        const markDoneRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: true }),
        });
        assert.equal(markDoneRes.status, 200);
        const markedDoneTask = await markDoneRes.json();
        assert.equal(markedDoneTask.id, createdTask.id);
        assert.equal(markedDoneTask.title, "Ny oppgave");
        assert.equal(markedDoneTask.done, true);

        const afterMarkDoneRes = await fetch(`${BASE_URL}/api/tasks`);
        const afterMarkDoneBody = await afterMarkDoneRes.json();
        assert.equal(
            afterMarkDoneBody.tasks.some((t) => t.id === createdTask.id && t.done === true),
            true,
        );

        const markDoneAgainRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: true }),
        });
        assert.equal(markDoneAgainRes.status, 200);
        assert.equal((await markDoneAgainRes.json()).done, true);

        const markUndoneRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: false }),
        });
        assert.equal(markUndoneRes.status, 200);
        assert.equal((await markUndoneRes.json()).done, false);

        const patchMissingDoneRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        assert.equal(patchMissingDoneRes.status, 400);

        const patchNonBoolDoneRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: "true" }),
        });
        assert.equal(patchNonBoolDoneRes.status, 400);

        const patchInvalidJsonRes = await fetch(`${BASE_URL}/api/tasks/${createdTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: "{ugyldig",
        });
        assert.equal(patchInvalidJsonRes.status, 400);

        const patchMissingTaskRes = await fetch(`${BASE_URL}/api/tasks/999`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: true }),
        });
        assert.equal(patchMissingTaskRes.status, 404);

        const patchInvalidIdRes = await fetch(`${BASE_URL}/api/tasks/abc`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: true }),
        });
        assert.equal(patchInvalidIdRes.status, 404);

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

        const markTaskTwoDoneRes = await fetch(`${BASE_URL}/api/tasks/2`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: true }),
        });
        assert.equal(markTaskTwoDoneRes.status, 200);

        const noActiveTasksRes = await fetch(`${BASE_URL}/api/tasks?status=active`);
        assert.equal(noActiveTasksRes.status, 200);
        const noActiveTasksBody = await noActiveTasksRes.json();
        assert.deepEqual(noActiveTasksBody.tasks, []);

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
