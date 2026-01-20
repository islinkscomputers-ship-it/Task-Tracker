// Splash Screen
window.addEventListener("load", () => {
  setTimeout(() => {
    document.getElementById("splash").style.display = "none";
  }, 1200);
});

// Theme Toggle
const themeToggle = document.getElementById("themeToggle");

function setTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  localStorage.setItem("theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

setTheme(localStorage.getItem("theme") || "light");

themeToggle.onclick = () => {
  setTheme(document.body.classList.contains("dark") ? "light" : "dark");
};

// PIN Setup
const pinSetup = document.getElementById("pinSetup");
const pinInput = document.getElementById("pinInput");
const savePinBtn = document.getElementById("savePin");
let appPin = localStorage.getItem("appPin");

if (!appPin) pinSetup.classList.remove("hidden");

savePinBtn.onclick = () => {
  if (pinInput.value.length === 4) {
    localStorage.setItem("appPin", pinInput.value);
    appPin = pinInput.value;
    pinSetup.classList.add("hidden");
    alert("PIN saved successfully");
  } else {
    alert("PIN must be 4 digits");
  }
};

// Tasks Logic
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
const taskList = document.getElementById("taskList");
const taskInput = document.getElementById("taskTitle");
const reminderInput = document.getElementById("reminderTime");

// Auto-grow textarea
taskInput.addEventListener("input", () => {
  taskInput.style.height = "auto";
  taskInput.style.height = taskInput.scrollHeight + "px";
});

// Add Task
document.getElementById("addTaskBtn").onclick = () => {
  const title = taskInput.value.trim();
  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    completed: false,
    locked: false,
    reminder: reminderInput.value || null,
    notified: false
  });

  taskInput.value = "";
  taskInput.style.height = "auto";
  reminderInput.value = "";

  saveAndRender();
};

// Render Tasks
function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach(task => {
    const div = document.createElement("div");
    div.className = "task";

    div.innerHTML = `
      <span>${task.locked ? "🔒 Locked Task" : task.title}</span>
      <div>
        <button>✔</button>
        <button>🔒</button>
        <button>🗑</button>
      </div>
    `;

    const [doneBtn, lockBtn, delBtn] = div.querySelectorAll("button");

    doneBtn.onclick = () => {
      task.completed = !task.completed;
      saveAndRender();
    };

    lockBtn.onclick = () => {
      task.locked = !task.locked;
      saveAndRender();
    };

    delBtn.onclick = () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveAndRender();
    };

    taskList.appendChild(div);
  });
}

// Save & Update
function saveAndRender() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
  updateProgress();
}

// Progress
function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  document.getElementById("progressText").textContent = `Progress: ${percent}%`;
  document.getElementById("progressFill").style.width = percent + "%";
}

// Notifications
if ("Notification" in window) {
  Notification.requestPermission();
}

setInterval(() => {
  const now = Date.now();

  tasks.forEach(task => {
    if (task.reminder && !task.notified) {
      if (now >= new Date(task.reminder).getTime()) {
        new Notification("Task Reminder", { body: task.title });
        task.notified = true;
        saveAndRender();
      }
    }
  });
}, 60000);

// Export CSV
document.getElementById("exportCSV").onclick = () => {
  let csv = "Title,Completed,Locked\n";
  tasks.forEach(t => {
    csv += `"${t.title}",${t.completed},${t.locked}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "tasks.csv";
  a.click();
};

// Export PDF
document.getElementById("exportPDF").onclick = () => {
  let html = "<h2>My Tasks</h2><ul>";

  tasks.forEach(t => {
    html += `<li>${t.completed ? "✔" : "⬜"} ${t.title}</li>`;
  });

  html += "</ul>";

  const win = window.open("");
  win.document.write(html);
  win.print();
};

// Init
renderTasks();
updateProgress();
