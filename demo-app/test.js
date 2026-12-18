const assert = require("assert/strict");
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const TEST_PORT = 4123;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
const LOCAL_DATA_FILE = path.join(__dirname, "data", "tasks.json");

function startServer(dataFile) {
    return new Promise((resolve, reject) => {
        const server = spawn(process.execPath, ["server.js"], {
            cwd: __dirname,
            env: { ...process.env, PORT: String(TEST_PORT), DATA_FILE: dataFile },
        });
        let stderr = "";
        server.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        server.stdout.once("data", () => resolve(server));
        server.once("error", reject);
        server.once("exit", (code) => {
            if (code !== 0 && code !== null) {
                reject(new Error(`Server avsluttet tidlig med kode ${code}: ${stderr}`));
            }
        });
    });
}

function stopServer(server) {
    if (!server || server.exitCode !== null) {
        return Promise.resolve();
    }
    return new Promise((resolve) => {
        server.once("exit", resolve);
        server.kill();
    });
}

async function runTests() {
    const localDataBefore = fs.existsSync(LOCAL_DATA_FILE)
        ? fs.readFileSync(LOCAL_DATA_FILE, "utf8")
        : null;
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "demo-app-test-"));
    const testDataFile = path.join(tempDir, "tasks.json");
    const initialTasks = [
        { id: 1, title: "Sett opp prosjektregler i AGENTS.md", done: true },
        { id: 2, title: "Bygg mekanisk sjekkskript i Node", done: false },
    ];
    fs.writeFileSync(testDataFile, `${JSON.stringify(initialTasks, null, 4)}\n`, "utf8");

    let server = await startServer(testDataFile);

    try {
        const tasksRes = await fetch(`${BASE_URL}/api/tasks`);
        assert.equal(tasksRes.status, 200);
        const body = await tasksRes.json();
        assert.equal(Array.isArray(body.tasks), true);
        assert.deepEqual(body.tasks[0], {
            id: 1,
            title: "Sett opp prosjektregler i AGENTS.md",
            done: true,
            priority: "middels",
            category: "",
        });
        assert.deepEqual(body.stats, { total: 2, active: 1, done: 1, highPriority: 0 });
        assert.deepEqual(body.categories, []);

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
        assert.equal(createdTask.priority, "middels");
        assert.equal(createdTask.category, "");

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

        const richCreateRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: "Skriv API-tester",
                priority: "høy",
                category: "  Backend  ",
            }),
        });
        assert.equal(richCreateRes.status, 201);
        const richTask = await richCreateRes.json();
        assert.equal(richTask.priority, "høy");
        assert.equal(richTask.category, "Backend");

        const invalidPriorityRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: "Ugyldig", priority: "kritisk" }),
        });
        assert.equal(invalidPriorityRes.status, 400);

        const invalidCategoryRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: "Ugyldig", category: 123 }),
        });
        assert.equal(invalidCategoryRes.status, 400);

        const filterPriorityRes = await fetch(`${BASE_URL}/api/tasks?priority=h%C3%B8y`);
        assert.equal(filterPriorityRes.status, 200);
        const filterPriorityBody = await filterPriorityRes.json();
        assert.equal(filterPriorityBody.tasks.length, 1);
        assert.equal(filterPriorityBody.tasks[0].id, richTask.id);
        assert.deepEqual(filterPriorityBody.stats, {
            total: 3,
            active: 1,
            done: 2,
            highPriority: 1,
        });
        assert.deepEqual(filterPriorityBody.categories, ["Backend"]);

        const invalidPriorityFilterRes = await fetch(`${BASE_URL}/api/tasks?priority=feil`);
        assert.equal(invalidPriorityFilterRes.status, 400);

        const filterCategoryRes = await fetch(`${BASE_URL}/api/tasks?category=backend`);
        assert.equal(filterCategoryRes.status, 200);
        assert.equal((await filterCategoryRes.json()).tasks.length, 1);

        const searchTitleRes = await fetch(`${BASE_URL}/api/tasks?q=mekanisk`);
        assert.equal(searchTitleRes.status, 200);
        assert.equal((await searchTitleRes.json()).tasks.length, 1);

        const searchCategoryRes = await fetch(`${BASE_URL}/api/tasks?q=BACK`);
        assert.equal(searchCategoryRes.status, 200);
        assert.equal((await searchCategoryRes.json()).tasks.length, 1);

        const patchFieldsRes = await fetch(`${BASE_URL}/api/tasks/${richTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ priority: "lav", category: "Test", title: "Oppdatert" }),
        });
        assert.equal(patchFieldsRes.status, 200);
        const patchedTask = await patchFieldsRes.json();
        assert.equal(patchedTask.priority, "lav");
        assert.equal(patchedTask.category, "Test");
        assert.equal(patchedTask.title, "Oppdatert");

        const patchInvalidPriorityRes = await fetch(`${BASE_URL}/api/tasks/${richTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ priority: "feil" }),
        });
        assert.equal(patchInvalidPriorityRes.status, 400);

        const patchBlankTitleRes = await fetch(`${BASE_URL}/api/tasks/${richTask.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: "   " }),
        });
        assert.equal(patchBlankTitleRes.status, 400);

        const cleanupRichRes = await fetch(`${BASE_URL}/api/tasks/${richTask.id}`, {
            method: "DELETE",
        });
        assert.equal(cleanupRichRes.status, 204);

        const cssRes = await fetch(`${BASE_URL}/css/styles.css`);
        assert.equal(cssRes.status, 200);
        assert.match(cssRes.headers.get("content-type"), /text\/css/);

        const varsCssRes = await fetch(`${BASE_URL}/css/imports/variables.css`);
        assert.equal(varsCssRes.status, 200);

        const jsRes = await fetch(`${BASE_URL}/js/app.js`);
        assert.equal(jsRes.status, 200);
        assert.match(jsRes.headers.get("content-type"), /application\/javascript/);

        const traversalRes = await fetch(`${BASE_URL}/%2e%2e/server.js`);
        assert.equal(traversalRes.status, 404);

        await stopServer(server);
        server = await startServer(testDataFile);

        const persistedRes = await fetch(`${BASE_URL}/api/tasks`);
        assert.equal(persistedRes.status, 200);
        const persistedBody = await persistedRes.json();
        assert.deepEqual(persistedBody.tasks, [
            {
                id: 1,
                title: "Sett opp prosjektregler i AGENTS.md",
                done: true,
                priority: "middels",
                category: "",
            },
            {
                id: 2,
                title: "Bygg mekanisk sjekkskript i Node",
                done: true,
                priority: "middels",
                category: "",
            },
        ]);

        const freshDataFile = path.join(tempDir, "nested", "fresh-tasks.json");
        await stopServer(server);
        server = await startServer(freshDataFile);

        const emptyStartRes = await fetch(`${BASE_URL}/api/tasks`);
        assert.equal(emptyStartRes.status, 200);
        assert.deepEqual((await emptyStartRes.json()).tasks, []);

        const firstTaskRes = await fetch(`${BASE_URL}/api/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: "Første lagrede oppgave" }),
        });
        assert.equal(firstTaskRes.status, 201);
        assert.equal(fs.existsSync(freshDataFile), true);

        const localDataAfter = fs.existsSync(LOCAL_DATA_FILE)
            ? fs.readFileSync(LOCAL_DATA_FILE, "utf8")
            : null;
        assert.equal(localDataAfter, localDataBefore);

        console.log("Alle tester i demo-app bestod.");
    } finally {
        await stopServer(server);
        fs.rmSync(tempDir, { recursive: true, force: true });
    }
}

runTests().catch((err) => {
    console.error(err);
    process.exit(1);
});
