const PRIORITIES = [
    { value: "lav", label: "Lav" },
    { value: "middels", label: "Middels" },
    { value: "høy", label: "Høy" },
];

const state = {
    status: "all",
    priority: "all",
    category: "all",
    q: "",
};

let loadToken = 0;
let searchTimer = null;

/**
 * Viser eller skjuler en feilmelding i et gitt element.
 *
 * @param {string} elementId
 * @param {string} message
 */
function setError(elementId, message) {
    const el = document.getElementById(elementId);
    el.textContent = message;
    el.hidden = !message;
}

/**
 * Henter oppgaver, nøkkeltall og tilgjengelige kategorier fra API-et.
 *
 * @returns {Promise<{ tasks: Array<object>, stats: object, categories: string[] }>}
 */
async function fetchTasks() {
    const params = new URLSearchParams();
    if (state.status !== "all") {
        params.set("status", state.status);
    }
    if (state.priority !== "all") {
        params.set("priority", state.priority);
    }
    if (state.category !== "all") {
        params.set("category", state.category);
    }
    if (state.q) {
        params.set("q", state.q);
    }

    const query = params.toString();
    const url = query ? `/api/tasks?${query}` : "/api/tasks";
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error || "Kunne ikke hente oppgaver");
    }

    return data;
}

/**
 * Oppretter en ny oppgave mot API-et.
 *
 * @param {{ title: string, priority: string, category: string }} payload
 * @returns {Promise<object>}
 */
async function createTask(payload) {
    const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error || "Kunne ikke opprette oppgave");
    }

    return data;
}

/**
 * Oppdaterer ett eller flere felt på en eksisterende oppgave.
 *
 * @param {number} taskId
 * @param {object} updates
 * @returns {Promise<object>}
 */
async function updateTask(taskId, updates) {
    const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
    });
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error || "Kunne ikke oppdatere oppgave");
    }

    return data;
}

/**
 * Sletter en oppgave fra API-et.
 *
 * @param {number} taskId
 */
async function deleteTask(taskId) {
    const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });

    if (!res.ok) {
        let message = "Kunne ikke slette oppgave";
        try {
            const data = await res.json();
            if (data.error) {
                message = data.error;
            }
        } catch {
            // Beholder standardfeilmelding ved tomt svar.
        }
        throw new Error(message);
    }
}

/**
 * Oppdaterer nøkkeltallene øverst på siden.
 *
 * @param {{ total: number, active: number, done: number, highPriority: number }} stats
 */
function renderStats(stats) {
    document.getElementById("stat-total").textContent = String(stats.total);
    document.getElementById("stat-active").textContent = String(stats.active);
    document.getElementById("stat-done").textContent = String(stats.done);
    document.getElementById("stat-high").textContent = String(stats.highPriority);
}

/**
 * Oppdaterer kategorifilter og forslag i skjemaet uten å miste aktivt valg.
 *
 * @param {string[]} categories
 */
function renderCategories(categories) {
    const select = document.getElementById("filter-category");
    const datalist = document.getElementById("category-suggestions");
    const current = state.category;

    select.innerHTML = "";
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Alle kategorier";
    select.appendChild(allOption);

    const options = new Set(categories);
    if (current !== "all" && current) {
        options.add(current);
    }

    options.forEach((category) => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
    select.value = current;

    datalist.innerHTML = "";
    categories.forEach((category) => {
        const option = document.createElement("option");
        option.value = category;
        datalist.appendChild(option);
    });
}

/**
 * Bygger DOM-elementet for en enkelt oppgaverad.
 *
 * @param {{ id: number, title: string, done: boolean, priority: string, category: string }} task
 * @returns {HTMLLIElement}
 */
function buildTaskItem(task) {
    const li = document.createElement("li");
    li.className = task.done ? "task-item is-done" : "task-item";

    const main = document.createElement("label");
    main.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = Boolean(task.done);
    checkbox.addEventListener("change", async () => {
        const nextDone = checkbox.checked;
        checkbox.disabled = true;
        setError("list-error", "");

        try {
            await updateTask(task.id, { done: nextDone });
            await loadTasks();
        } catch (err) {
            checkbox.checked = !nextDone;
            checkbox.disabled = false;
            setError("list-error", err.message);
        }
    });

    const content = document.createElement("span");
    content.className = "task-content";

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;
    content.appendChild(title);

    if (task.category) {
        const category = document.createElement("span");
        category.className = "task-category";
        category.textContent = task.category;
        content.appendChild(category);
    }

    main.appendChild(checkbox);
    main.appendChild(content);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const prioritySelect = document.createElement("select");
    prioritySelect.className = `priority-select priority-${task.priority}`;
    prioritySelect.setAttribute("aria-label", `Prioritet for ${task.title}`);

    PRIORITIES.forEach(({ value, label }) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        prioritySelect.appendChild(option);
    });
    prioritySelect.value = task.priority;

    prioritySelect.addEventListener("change", async () => {
        const previous = task.priority;
        const next = prioritySelect.value;
        prioritySelect.disabled = true;
        setError("list-error", "");

        try {
            await updateTask(task.id, { priority: next });
            await loadTasks();
        } catch (err) {
            prioritySelect.value = previous;
            prioritySelect.disabled = false;
            setError("list-error", err.message);
        }
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn-delete";
    deleteButton.textContent = "Slett";
    deleteButton.setAttribute("aria-label", `Slett ${task.title}`);
    deleteButton.addEventListener("click", async () => {
        deleteButton.disabled = true;
        setError("list-error", "");

        try {
            await deleteTask(task.id);
            await loadTasks();
        } catch (err) {
            deleteButton.disabled = false;
            setError("list-error", err.message);
        }
    });

    actions.appendChild(prioritySelect);
    actions.appendChild(deleteButton);

    li.appendChild(main);
    li.appendChild(actions);
    return li;
}

/**
 * Tegner oppgavelisten og tom tilstand basert på mottatte oppgaver.
 *
 * @param {Array<object>} tasks
 */
function renderTasks(tasks) {
    const list = document.getElementById("task-list");
    const emptyState = document.getElementById("empty-state");

    list.innerHTML = "";
    emptyState.hidden = tasks.length > 0;

    tasks.forEach((task) => {
        list.appendChild(buildTaskItem(task));
    });
}

/**
 * Henter og oppdaterer visningen uten å la eldre svar overskrive nyere.
 */
async function loadTasks() {
    const currentToken = ++loadToken;
    setError("list-error", "");

    try {
        const data = await fetchTasks();
        if (currentToken !== loadToken) {
            return;
        }

        renderStats(data.stats);
        renderCategories(data.categories);
        renderTasks(data.tasks);
    } catch (err) {
        if (currentToken === loadToken) {
            setError("list-error", err.message);
        }
    }
}

/**
 * Setter aktiv statusfane og laster oppgaver på nytt.
 *
 * @param {string} status
 */
function setActiveStatus(status) {
    state.status = status;
    document.querySelectorAll("#status-tabs button[data-status]").forEach((button) => {
        button.setAttribute("aria-selected", String(button.dataset.status === status));
    });
    loadTasks();
}

document.getElementById("task-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    setError("form-error", "");

    const titleInput = document.getElementById("task-title");
    const categoryInput = document.getElementById("task-category");
    const prioritySelect = document.getElementById("task-priority");
    const submitButton = event.target.querySelector('button[type="submit"]');

    const title = titleInput.value.trim();
    if (!title) {
        setError("form-error", "Skriv inn en tittel før du legger til oppgaven.");
        titleInput.focus();
        return;
    }

    submitButton.disabled = true;
    try {
        await createTask({
            title,
            category: categoryInput.value.trim(),
            priority: prioritySelect.value,
        });
        titleInput.value = "";
        categoryInput.value = "";
        prioritySelect.value = "middels";
        await loadTasks();
        titleInput.focus();
    } catch (err) {
        setError("form-error", err.message);
    } finally {
        submitButton.disabled = false;
    }
});

document.getElementById("status-tabs").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-status]");
    if (!button) {
        return;
    }
    setActiveStatus(button.dataset.status);
});

document.getElementById("search-input").addEventListener("input", (event) => {
    state.q = event.target.value.trim();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadTasks, 150);
});

document.getElementById("filter-priority").addEventListener("change", (event) => {
    state.priority = event.target.value;
    loadTasks();
});

document.getElementById("filter-category").addEventListener("change", (event) => {
    state.category = event.target.value;
    loadTasks();
});

loadTasks();
