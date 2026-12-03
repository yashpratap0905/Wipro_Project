// Toggle this flag to 'false' once your Java Spring Boot backend is running
const USE_MOCK_DATA = true; 
const API_BASE_URL = "http://localhost:8080/api/tasks";

let tasks = JSON.parse(localStorage.getItem("capstone_tasks")) || [
    { id: 101, title: "Setup Spring Boot Microservice", assignee: "Ananya", status: "COMPLETED" },
    { id: 102, title: "Configure MySQL & Hibernate JPA", assignee: "Vikram", status: "IN_PROGRESS" },
    { id: 103, title: "Write JUnit Test Cases", assignee: "Sneha", status: "PENDING" }
];

const taskForm = document.getElementById("taskForm");
const taskTableBody = document.getElementById("taskTableBody");
const searchInput = document.getElementById("searchInput");

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
    fetchTasks();
});

// 1. READ (GET)
async function fetchTasks() {
    if (!USE_MOCK_DATA) {
        try {
            const response = await fetch(API_BASE_URL);
            tasks = await response.json();
        } catch (error) {
            console.error("Error fetching from Java Backend:", error);
        }
    }
    renderTable(tasks);
}

// 2. CREATE (POST)
taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const newTask = {
        id: Math.floor(100 + Math.random() * 900), // Backend auto-generates ID in production
        title: document.getElementById("title").value,
        assignee: document.getElementById("assignee").value,
        status: document.getElementById("status").value
    };

    if (USE_MOCK_DATA) {
        tasks.push(newTask);
        saveMockData();
    } else {
        await fetch(API_BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newTask)
        });
        await fetchTasks();
    }

    taskForm.reset();
    renderTable(tasks);
});

// 3. UPDATE (PUT)
async function cycleStatus(id) {
    const statusOrder = ["PENDING", "IN_PROGRESS", "COMPLETED"];
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const nextIndex = (statusOrder.indexOf(task.status) + 1) % statusOrder.length;
    task.status = statusOrder[nextIndex];

    if (USE_MOCK_DATA) {
        saveMockData();
        renderTable(tasks);
    } else {
        await fetch(`${API_BASE_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(task)
        });
        await fetchTasks();
    }
}

// 4. DELETE (DELETE)
async function deleteTask(id) {
    if (USE_MOCK_DATA) {
        tasks = tasks.filter(t => t.id !== id);
        saveMockData();
        renderTable(tasks);
    } else {
        await fetch(`${API_BASE_URL}/${id}`, { method: "DELETE" });
        await fetchTasks();
    }
}

// Search Filter
searchInput.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = tasks.filter(t => 
        t.title.toLowerCase().includes(term) || 
        t.assignee.toLowerCase().includes(term)
    );
    renderTable(filtered);
});

// Render UI
function renderTable(data) {
    taskTableBody.innerHTML = "";
    data.forEach(task => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>#${task.id}</td>
            <td>${task.title}</td>
            <td>${task.assignee}</td>
            <td><span class="badge badge-${task.status}">${task.status.replace("_", " ")}</span></td>
            <td>
                <button class="action-btn btn-toggle" onclick="cycleStatus(${task.id})">Next Stage</button>
                <button class="action-btn btn-delete" onclick="deleteTask(${task.id})">Delete</button>
            </td>
        `;
        taskTableBody.appendChild(row);
    });
}

function saveMockData() {
    localStorage.setItem("capstone_tasks", JSON.stringify(tasks));
}
