const API_BASE_URL = "http://localhost:8080/api";

const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const authForm = document.getElementById("authForm");
const taskForm = document.getElementById("taskForm");
const toggleAuthModeBtn = document.getElementById("toggleAuthMode");
const authTitle = document.getElementById("authTitle");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const authMessage = document.getElementById("authMessage");
const taskMessage = document.getElementById("taskMessage");
const boardMessage = document.getElementById("boardMessage");
const nameField = document.getElementById("nameField");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");
const logoutBtn = document.getElementById("logoutBtn");
const refreshBtn = document.getElementById("refreshBtn");
const loadingState = document.getElementById("loadingState");
const welcomeText = document.getElementById("welcomeText");

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const doneList = document.getElementById("doneList");
const todoCount = document.getElementById("todoCount");
const progressCount = document.getElementById("progressCount");
const doneCount = document.getElementById("doneCount");

let isLoginMode = false;
let tasks = [];

const authState = {
    token: localStorage.getItem("taskManagerToken") || "",
    user: JSON.parse(localStorage.getItem("taskManagerUser") || "null")
};

function setMessage(element, text, type = "") {
    element.textContent = text;
    element.className = `message ${type}`.trim();
}

function saveAuth(token, user) {
    authState.token = token;
    authState.user = user;
    localStorage.setItem("taskManagerToken", token);
    localStorage.setItem("taskManagerUser", JSON.stringify(user));
}

function clearAuth() {
    authState.token = "";
    authState.user = null;
    localStorage.removeItem("taskManagerToken");
    localStorage.removeItem("taskManagerUser");
}

function updateAuthView() {
    if (authState.token && authState.user) {
        authSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");
        welcomeText.textContent = `${authState.user.name}'s task board`;
        fetchTasks();
        return;
    }

    dashboardSection.classList.add("hidden");
    authSection.classList.remove("hidden");
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    authTitle.textContent = isLoginMode ? "Welcome back" : "Create your account";
    authSubmitBtn.textContent = isLoginMode ? "Login" : "Register";
    toggleAuthModeBtn.textContent = isLoginMode ? "Need an account?" : "Already have an account?";
    nameField.classList.toggle("hidden", isLoginMode);
    setMessage(authMessage, "");
    authForm.reset();
}

async function apiRequest(path, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (authState.token) {
        headers.Authorization = `Bearer ${authState.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers
    });

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
        const errorMessage = payload?.message || "Request failed";
        throw new Error(errorMessage);
    }

    return payload;
}

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setMessage(authMessage, "Please wait...");

    const formData = new FormData(authForm);
    const payload = {
        email: formData.get("email").trim(),
        password: formData.get("password").trim()
    };

    if (!isLoginMode) {
        payload.name = formData.get("name").trim();
    }

    try {
        const endpoint = isLoginMode ? "/auth/login" : "/auth/register";
        const data = await apiRequest(endpoint, {
            method: "POST",
            body: JSON.stringify(payload)
        });
        saveAuth(data.token, data.user);
        setMessage(authMessage, isLoginMode ? "Login successful" : "Registration successful", "success");
        authForm.reset();
        updateAuthView();
    } catch (error) {
        setMessage(authMessage, error.message, "error");
    }
});

taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setMessage(taskMessage, "Saving task...");

    const taskId = document.getElementById("taskId").value;
    const payload = {
        title: document.getElementById("title").value.trim(),
        description: document.getElementById("description").value.trim(),
        stage: document.getElementById("stage").value
    };

    try {
        if (taskId) {
            await apiRequest(`/tasks/${taskId}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            setMessage(taskMessage, "Task updated successfully", "success");
        } else {
            await apiRequest("/tasks", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            setMessage(taskMessage, "Task created successfully", "success");
        }

        resetTaskForm();
        fetchTasks();
    } catch (error) {
        setMessage(taskMessage, error.message, "error");
    }
});

async function fetchTasks() {
    loadingState.classList.remove("hidden");
    setMessage(boardMessage, "");

    try {
        tasks = await apiRequest("/tasks");
        renderTasks();
    } catch (error) {
        if (error.message.toLowerCase().includes("forbidden") || error.message.toLowerCase().includes("unauthorized")) {
            clearAuth();
            updateAuthView();
        }
        setMessage(boardMessage, error.message, "error");
    } finally {
        loadingState.classList.add("hidden");
    }
}

function renderTasks() {
    const groups = {
        TODO: [],
        IN_PROGRESS: [],
        DONE: []
    };

    tasks.forEach((task) => {
        groups[task.stage].push(task);
    });

    renderTaskColumn(todoList, groups.TODO, "No tasks in Todo yet.");
    renderTaskColumn(progressList, groups.IN_PROGRESS, "No tasks in progress yet.");
    renderTaskColumn(doneList, groups.DONE, "No completed tasks yet.");

    todoCount.textContent = String(groups.TODO.length);
    progressCount.textContent = String(groups.IN_PROGRESS.length);
    doneCount.textContent = String(groups.DONE.length);
}

function renderTaskColumn(container, items, emptyMessage) {
    container.innerHTML = "";

    if (!items.length) {
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";
        emptyState.textContent = emptyMessage;
        container.appendChild(emptyState);
        return;
    }

    items.forEach((task) => {
        const card = document.createElement("article");
        card.className = "task-card";
        card.innerHTML = `
            <div>
                <h5>${escapeHtml(task.title)}</h5>
                <p>${escapeHtml(task.description || "No description added.")}</p>
            </div>
            <div class="task-meta">
                <span>${formatStage(task.stage)}</span>
                <span>${formatDate(task.updatedAt)}</span>
            </div>
            <div class="task-actions">
                <button class="action-button" type="button" data-action="edit" data-id="${task.id}">Edit</button>
                <button class="action-button delete" type="button" data-action="delete" data-id="${task.id}">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function formatStage(stage) {
    if (stage === "IN_PROGRESS") {
        return "In Progress";
    }
    if (stage === "TODO") {
        return "Todo";
    }
    return "Done";
}

function formatDate(value) {
    return new Date(value).toLocaleString();
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function resetTaskForm() {
    taskForm.reset();
    document.getElementById("taskId").value = "";
    formTitle.textContent = "Create a new task";
    cancelEditBtn.classList.add("hidden");
}

function fillTaskForm(task) {
    document.getElementById("taskId").value = task.id;
    document.getElementById("title").value = task.title;
    document.getElementById("description").value = task.description;
    document.getElementById("stage").value = task.stage;
    formTitle.textContent = "Edit task";
    cancelEditBtn.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
        return;
    }

    const action = target.dataset.action;
    const taskId = Number(target.dataset.id);
    if (!action || !taskId) {
        return;
    }

    const selectedTask = tasks.find((task) => task.id === taskId);
    if (!selectedTask) {
        return;
    }

    if (action === "edit") {
        fillTaskForm(selectedTask);
        return;
    }

    if (action === "delete") {
        const confirmed = window.confirm(`Delete "${selectedTask.title}"?`);
        if (!confirmed) {
            return;
        }

        try {
            await apiRequest(`/tasks/${taskId}`, { method: "DELETE" });
            setMessage(boardMessage, "Task deleted successfully", "success");
            if (document.getElementById("taskId").value === String(taskId)) {
                resetTaskForm();
            }
            fetchTasks();
        } catch (error) {
            setMessage(boardMessage, error.message, "error");
        }
    }
});

toggleAuthModeBtn.addEventListener("click", toggleAuthMode);
cancelEditBtn.addEventListener("click", () => {
    resetTaskForm();
    setMessage(taskMessage, "");
});
logoutBtn.addEventListener("click", () => {
    clearAuth();
    tasks = [];
    resetTaskForm();
    setMessage(boardMessage, "");
    setMessage(taskMessage, "");
    updateAuthView();
});
refreshBtn.addEventListener("click", fetchTasks);

updateAuthView();
