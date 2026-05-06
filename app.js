const API = "/api";

// ---------------- LOGIN ----------------
async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const res = await fetch(API + "/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("userEmail", data.user.email);
            alert("✅ Login successful");
            window.location.href = "dashboard.html";
        } else {
            alert(data.error);
        }
    } catch (err) {
        console.log(err);
        alert("❌ Server Error");
    }
}

// ---------------- CREATE TASK ----------------
async function createTask() {
    const title = document.getElementById("title").value;
    const priority = document.getElementById("priority").value;
    const token = localStorage.getItem("token");

    if (!title) {
        alert("Enter task title");
        return;
    }

    try {
        const res = await fetch("/api/task", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                token: token
            },
            body: JSON.stringify({ title: title, priority: priority })
        });

        const data = await res.json();

        if (res.ok) {
            alert("✅ Task Created");
            document.getElementById("title").value = "";
            loadTasks();
        } else {
            alert(data.error || "Task creation failed");
        }
    } catch (err) {
        console.log(err);
        alert("❌ Server Error");
    }
}

// ---------------- LOAD TASKS ----------------
async function loadTasks() {
    const token = localStorage.getItem("token");
    const search = document.getElementById("search")?.value.toLowerCase() || "";

    try {
        const res = await fetch(API + "/task", {
            headers: { token: token }
        });

        const tasks = await res.json();
        const list = document.getElementById("taskList");

        if (!list) return;
        list.innerHTML = "";

        if (tasks.length === 0) {
            list.innerHTML = "<li>No tasks yet. Create one! 🎯</li>";
            return;
        }

        tasks
            .filter(task => task.title.toLowerCase().includes(search))
            .forEach(task => {
                const li = document.createElement("li");
                const overdue = new Date(task.dueDate) < new Date() && task.status !== "Completed";
                
                li.innerHTML = `
                    <b>${task.title}</b><br>
                    Priority: ${task.priority}<br>
                    Status: ${task.status}<br>
                    ${overdue ? "⚠️ Overdue<br>" : ""}
                    <button onclick="deleteTask('${task._id}')" style="margin-top:10px; background:#dc3545; color:white; border:none; padding:5px 10px; border-radius:3px; cursor:pointer;">
                        Delete
                    </button>
                `;
                list.appendChild(li);
            });
    } catch (err) {
        console.log(err);
        list.innerHTML = "<li>Error loading tasks. Please login again.</li>";
    }
}

// ---------------- DELETE TASK ----------------
async function deleteTask(id) {
    const token = localStorage.getItem("token");
    
    try {
        await fetch(API + "/task/" + id, {
            method: "DELETE",
            headers: { token: token }
        });
        loadTasks();
    } catch(err) {
        alert("Failed to delete task");
    }
}

// ---------------- AUTO LOAD ----------------
if (window.location.pathname.includes("dashboard.html")) {
    loadTasks();
}