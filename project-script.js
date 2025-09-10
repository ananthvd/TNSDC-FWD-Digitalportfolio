// Task Manager — project-script.js
// Simple CRUD with localStorage, search & filter, edit inline

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const stats = document.getElementById("stats");
const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");

let tasks = [];

/* Utilities */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

function save() {
  localStorage.setItem("tm_tasks_v1", JSON.stringify(tasks));
}

function load() {
  const raw = localStorage.getItem("tm_tasks_v1");
  tasks = raw ? JSON.parse(raw) : [];
}

/* Rendering */
function render() {
  const q = searchInput.value.trim().toLowerCase();
  const filter = filterSelect.value;

  taskList.innerHTML = "";

  const filtered = tasks.filter(t => {
    if (filter === "active" && t.completed) return false;
    if (filter === "completed" && !t.completed) return false;
    if (q && !t.title.toLowerCase().includes(q)) return false;
    return true;
  });

  if (filtered.length === 0) {
    taskList.innerHTML = `<li style="color:#6b7280;padding:14px;border-radius:8px;background:#fff;border:1px dashed #eef2ff">No tasks found</li>`;
  } else {
    filtered.forEach(task => {
      const li = document.createElement("li");
      li.className = "task-item" + (task.completed ? " task-completed" : "");
      li.dataset.id = task.id;

      li.innerHTML = `
        <div class="task-left">
          <input type="checkbox" class="toggle-complete" ${task.completed ? "checked" : ""} />
          <div>
            <div class="task-title">${escapeHTML(task.title)}</div>
            <div class="task-meta">Created: ${new Date(task.createdAt).toLocaleString()}</div>
          </div>
        </div>
        <div class="task-actions">
          <button class="icon-btn edit-btn" title="Edit">✏️</button>
          <button class="icon-btn delete-btn" title="Delete">🗑️</button>
        </div>
      `;
      taskList.appendChild(li);

      // events
      li.querySelector(".toggle-complete").addEventListener("change", () => {
        toggleComplete(task.id);
      });
      li.querySelector(".delete-btn").addEventListener("click", () => {
        deleteTask(task.id);
      });
      li.querySelector(".edit-btn").addEventListener("click", () => {
        startEdit(task.id, li);
      });
    });
  }

  updateStats();
}

/* Escape to avoid naive injection (safe innerHTML uses above only for trusted pieces) */
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m]));
}

/* Actions */
function addTask(title) {
  tasks.unshift({
    id: uid(),
    title: title.trim(),
    completed: false,
    createdAt: Date.now()
  });
  save();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

function toggleComplete(id) {
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
  save();
  render();
}

function updateTask(id, newTitle) {
  tasks = tasks.map(t => t.id === id ? {...t, title: newTitle.trim()} : t);
  save();
  render();
}

/* Inline edit */
function startEdit(id, listItem) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  // replace title area with input
  const titleDiv = listItem.querySelector(".task-title");
  const input = document.createElement("input");
  input.type = "text";
  input.value = task.title;
  input.style.padding = "6px";
  input.style.borderRadius = "6px";
  input.style.width = "320px";
  titleDiv.replaceWith(input);
  input.focus();

  function finish(saveEdit) {
    if (saveEdit) {
      const val = input.value.trim();
      if (val) updateTask(id, val);
    }
    render();
  }

  input.addEventListener("blur", () => finish(true));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });
}

/* Stats */
function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  stats.textContent = `${done} / ${total} completed`;
}

/* Events */
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = taskInput.value.trim();
  if (!val) return;
  addTask(val);
  taskInput.value = "";
});

searchInput.addEventListener("input", render);
filterSelect.addEventListener("change", render);

/* init */
load();
render();
