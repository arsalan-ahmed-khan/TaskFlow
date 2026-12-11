
// TaskFlow API
const API_BASE_URL = "https://YOUR-BACKEND.onrender.com";

const API_URL = `${API_BASE_URL}/api/tasks`;

let allTasks = [];
let editingTaskId = null;


// GET ALL TASKS
async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        allTasks = await response.json();

        renderTasks(allTasks);
        updateStatistics(allTasks);

    } catch (error) {
        console.log("Error loading tasks:", error);
    }
}


// DISPLAY TASKS
function renderTasks(tasks) {
    const taskList = document.getElementById("taskList");

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <tr>
                <td colspan="5" class="text-center p-10">
                    No tasks found
                </td>
            </tr>
        `;
        return;
    }

    taskList.innerHTML = tasks.map(task => `
        <tr class="border-b">
            <td class="p-4">
                <b>${escapeHTML(task.title)}</b>
                <p>${escapeHTML(task.description)}</p>
            </td>

            <td class="p-4">${escapeHTML(task.priority)}</td>

            <td class="p-4">${escapeHTML(task.status)}</td>

            <td class="p-4">${escapeHTML(task.due_date || "No date")}</td>

            <td class="p-4">
                <button onclick="editTask('${task._id}')"
                    class="text-indigo-600">
                    Edit
                </button>

                <button onclick="deleteTask('${task._id}')"
                    class="text-red-600">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}


// PREVENT HTML INJECTION
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// UPDATE STATISTICS
function updateStatistics(tasks) {
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("progressTasks").textContent =
        tasks.filter(task => task.status === "In Progress").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;
}


// SEARCH AND FILTER
function filterTasks() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const status = document.getElementById("statusFilter").value;
    const priority = document.getElementById("priorityFilter").value;

    const filtered = allTasks.filter(task =>
        (task.title || "").toLowerCase().includes(search) &&
        (status === "All" || task.status === status) &&
        (priority === "All" || task.priority === priority)
    );

    renderTasks(filtered);
}

document.getElementById("searchInput").addEventListener("input", filterTasks);
document.getElementById("statusFilter").addEventListener("change", filterTasks);
document.getElementById("priorityFilter").addEventListener("change", filterTasks);


// MODAL
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

function openModal() {
    taskModal.classList.remove("hidden");
    taskModal.classList.add("flex");
}

function closeTaskModal() {
    taskModal.classList.add("hidden");
    taskModal.classList.remove("flex");

    taskForm.reset();
    editingTaskId = null;

    document.getElementById("modalTitle").textContent = "Create New Task";
    document.getElementById("saveTaskBtn").textContent = "Save Task";
}


// ADD TASK BUTTON
document.getElementById("addTaskBtn").addEventListener("click", () => {
    editingTaskId = null;
    taskForm.reset();

    document.getElementById("modalTitle").textContent = "Create New Task";
    document.getElementById("saveTaskBtn").textContent = "Save Task";

    openModal();
});

document.getElementById("closeModalBtn").addEventListener("click", closeTaskModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeTaskModal);


// CREATE AND UPDATE TASK
taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const taskData = {
        title: document.getElementById("taskTitle").value,
        description: document.getElementById("taskDescription").value,
        priority: document.getElementById("taskPriority").value,
        status: document.getElementById("taskStatus").value,
        due_date: document.getElementById("taskDueDate").value
    };

    let url = API_URL;
    let method = "POST";

    if (editingTaskId) {
        url = API_URL + "/" + editingTaskId;
        method = "PUT";
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(taskData)
        });

        if (!response.ok) {
            alert("Unable to save task");
            return;
        }

        alert("Task saved successfully!");

        closeTaskModal();
        fetchTasks();

    } catch (error) {
        alert("Server connection failed");
        console.log(error);
    }
});


// EDIT TASK
async function editTask(id) {
    try {
        const response = await fetch(API_URL + "/" + id);

        if (!response.ok) {
            alert("Task not found");
            return;
        }

        const task = await response.json();

        editingTaskId = id;

        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskDescription").value = task.description;
        document.getElementById("taskPriority").value = task.priority;
        document.getElementById("taskStatus").value = task.status;
        document.getElementById("taskDueDate").value = task.due_date;

        document.getElementById("modalTitle").textContent = "Edit Task";
        document.getElementById("saveTaskBtn").textContent = "Update Task";

        openModal();

    } catch (error) {
        alert("Unable to open task");
        console.log(error);
    }
}

// DELETE TASK
async function deleteTask(id) {

    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(API_URL + "/" + id, {
            method: "DELETE"
        });

        if (response.ok) {
            alert("Task deleted successfully!");
            fetchTasks();
        } else {
            alert("Unable to delete task");
        }

    } catch (error) {
        alert("Server connection failed");
        console.log(error);
    }
}


// LOAD TASKS WHEN PAGE OPENS
fetchTasks();
























































































































/*
// ==========================================
// TASKFLOW - FRONTEND JAVASCRIPT
// ==========================================

// Flask backend API URL
const API_URL = "http://127.0.0.1:8000/api/tasks";

// Store all tasks received from MongoDB
let allTasks = [];


// ==========================================
// 1. FETCH TASKS FROM FLASK
// ==========================================

async function fetchTasks() {

    const taskList = document.getElementById("taskList");

    taskList.innerHTML = `
        <tr>
            <td colspan="5" class="text-center p-10 text-slate-400">
                Loading tasks...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const tasks = await response.json();

        // Store received tasks
        allTasks = Array.isArray(tasks) ? tasks : [];

        // Display tasks
        renderTasks(allTasks);

        // Update dashboard statistics
        updateStatistics(allTasks);

    } catch (error) {

        console.error("Error fetching tasks:", error);

        taskList.innerHTML = `
            <tr>
                <td colspan="5" class="text-center p-10 text-red-500">
                    Unable to load tasks. Check whether Flask is running.
                </td>
            </tr>
        `;
    }
}


// ==========================================
// 2. DISPLAY TASKS ON DASHBOARD
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


function renderTasks(tasks) {

    const taskList = document.getElementById("taskList");

    if (tasks.length === 0) {

        taskList.innerHTML = `
            <tr>
                <td colspan="5" class="text-center p-10 text-slate-400">
                    No tasks found. Add your first task!
                </td>
            </tr>
        `;

        return;
    }

    taskList.innerHTML = tasks.map(task => {

        const priorityColors = {
            High: "bg-red-100 text-red-600",
            Medium: "bg-amber-100 text-amber-600",
            Low: "bg-green-100 text-green-600"
        };

        const statusColors = {
            Pending: "bg-amber-100 text-amber-600",
            "In Progress": "bg-blue-100 text-blue-600",
            Completed: "bg-green-100 text-green-600"
        };

        const priorityClass =
            priorityColors[task.priority] || "bg-slate-100 text-slate-600";

        const statusClass =
            statusColors[task.status] || "bg-slate-100 text-slate-600";

        return `
            <tr class="border-b border-slate-100 hover:bg-slate-50">

                <td class="p-4">
                    <p class="font-semibold text-slate-800">
                        ${escapeHTML(task.title)}
                    </p>

                    <p class="text-xs text-slate-500 mt-1">
                        ${escapeHTML(task.description)}
                    </p>
                </td>

                <td class="p-4">
                    <span class="px-3 py-1 rounded-full text-xs font-medium ${priorityClass}">
                        ${escapeHTML(task.priority)}
                    </span>
                </td>

                <td class="p-4">
                    <span class="px-3 py-1 rounded-full text-xs font-medium ${statusClass}">
                        ${escapeHTML(task.status)}
                    </span>
                </td>

                <td class="p-4 text-sm text-slate-500">
                    ${escapeHTML(task.due_date || "No date")}
                </td>

               <td class="p-4">
                    <button onclick="editTask('${task._id}')"
                      class="text-indigo-600">
                      Edit
                    </button>
               </td>

            </tr>
        `;

    }).join("");
}


// ==========================================
// 3. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics(tasks) {

    const total = tasks.length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const inProgress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("progressTasks").textContent = inProgress;

    document.getElementById("completedTasks").textContent = completed;
}


// ==========================================
// 4. SEARCH AND FILTER TASKS
// ==========================================

function filterTasks() {

    const searchValue = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const statusValue = document
        .getElementById("statusFilter")
        .value;

    const priorityValue = document
        .getElementById("priorityFilter")
        .value;

    const filteredTasks = allTasks.filter(task => {

        const matchesSearch =
            (task.title || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            statusValue === "All" || task.status === statusValue;

        const matchesPriority =
            priorityValue === "All" || task.priority === priorityValue;

        return matchesSearch && matchesStatus && matchesPriority;

    });

    renderTasks(filteredTasks);
}


// ==========================================
// 5. EVENT LISTENERS
// ==========================================

document.getElementById("searchInput")
    .addEventListener("input", filterTasks);

document.getElementById("statusFilter")
    .addEventListener("change", filterTasks);

document.getElementById("priorityFilter")
    .addEventListener("change", filterTasks);


// ==========================================
// 6. LOAD TASKS WHEN WEBSITE OPENS
// ==========================================

document.addEventListener("DOMContentLoaded", fetchTasks);




// ==========================================
// 7. ADD TASK MODAL FUNCTIONALITY
// ==========================================

const taskModal = document.getElementById("taskModal");
const addTaskBtn = document.getElementById("addTaskBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const taskForm = document.getElementById("taskForm");


// Open modal
addTaskBtn.addEventListener("click", () => {

    taskForm.reset();

    const message = document.getElementById("formMessage");
    message.classList.add("hidden");

    taskModal.classList.remove("hidden");
    taskModal.classList.add("flex");

});


// Close modal function
function closeTaskModal() {

    taskModal.classList.add("hidden");
    taskModal.classList.remove("flex");

}


// Close using X button
closeModalBtn.addEventListener("click", closeTaskModal);


// Close using Cancel button
cancelModalBtn.addEventListener("click", closeTaskModal);


// ==========================================
// 8. CREATE TASK USING POST API
// ==========================================

taskForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    const taskData = {
        title: document.getElementById("taskTitle").value,
        description: document.getElementById("taskDescription").value,
        priority: document.getElementById("taskPriority").value,
        status: document.getElementById("taskStatus").value,
        due_date: document.getElementById("taskDueDate").value
    };

    let url = API_URL;
    let method = "POST";

    if (editingTaskId) {
        url = API_URL + "/" + editingTaskId;
        method = "PUT";
    }

    const response = await fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(taskData)
    });

    if (response.ok) {

        alert("Task saved successfully!");

        editingTaskId = null;
        closeTaskModal();

        fetchTasks();
    }
});

let editingTaskId = null;

async function editTask(id) {

    const response = await fetch(`${API_URL}/${id}`);
    const task = await response.json();

    editingTaskId = id;

    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskDescription").value = task.description;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskStatus").value = task.status;
    document.getElementById("taskDueDate").value = task.due_date;

    document.getElementById("modalTitle").textContent = "Edit Task";
    document.getElementById("saveTaskBtn").textContent = "Update Task";

    taskModal.classList.remove("hidden");
    taskModal.classList.add("flex");
}
*/