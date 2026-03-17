/**
 * Study Planner ISC-1 (MVP)
 * Tasks + progress using localStorage (no backend).
 */

// Form and core UI elements
const form = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskDateInput = document.getElementById("task-date");
const taskSubjectSelect = document.getElementById("task-subject");
const taskPrioritySelect = document.getElementById("task-priority");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const progressFill = document.getElementById("progress-fill");
const progressPercent = document.getElementById("progress-percent");

// Optional UI (tabs, calendar, analytics) – kept very simple for MVP
const tabButtons = document.querySelectorAll(".tab");
const tabPanels = document.querySelectorAll(".tab-panel");
const calendarWeekEl = document.getElementById("calendar-week");
const analyticsTotal = document.getElementById("analytics-total");
const analyticsCompleted = document.getElementById("analytics-completed");
const analyticsPending = document.getElementById("analytics-pending");

// LocalStorage key
const STORAGE_KEY = "studyPlannerTasks";

// In-memory cache of tasks
let tasks = [];

// ---- Helpers for localStorage ----
function loadTasksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      tasks = [];
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      tasks = parsed;
    } else {
      tasks = [];
    }
  } catch {
    tasks = [];
  }
}

function saveTasksToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ---- Utility functions ----
function generateId() {
  return Date.now().toString() + "-" + Math.random().toString(16).slice(2);
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T12:00:00");
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

function getPriorityClass(priority) {
  const p = (priority || "Medium").toLowerCase();
  if (p === "high") return "task-card__badge--priority-high";
  if (p === "low") return "task-card__badge--priority-low";
  return "task-card__badge--priority-medium";
}

function getSubjectClass(subject) {
  const s = (subject || "").toLowerCase();
  if (s === "math") return "task-card__badge--subject-math";
  if (s === "programming") return "task-card__badge--subject-programming";
  if (s === "english") return "task-card__badge--subject-english";
  return "task-card__badge--subject-other";
}

// ---- Rendering ----
function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressFill.style.width = percent + "%";
  progressPercent.textContent = percent + "%";

  if (analyticsTotal && analyticsCompleted) {
    analyticsTotal.textContent = String(total);
    analyticsCompleted.textContent = String(completed);
    if (analyticsPending) {
      analyticsPending.textContent = String(pending);
    }
  }
}

function updateEmptyState() {
  if (!emptyState) return;
  if (tasks.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
  }
}

function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task-card" + (task.completed ? " task-card--completed" : "");
  li.dataset.id = task.id;

  const checkboxWrap = document.createElement("div");
  checkboxWrap.className = "task-card__checkbox-wrap";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-card__checkbox";
  checkbox.checked = !!task.completed;
  checkbox.setAttribute(
    "aria-label",
    "Mark as " + (task.completed ? "incomplete" : "completed")
  );
  checkbox.addEventListener("change", () => toggleComplete(task.id));
  checkboxWrap.appendChild(checkbox);

  const body = document.createElement("div");
  body.className = "task-card__body";

  const title = document.createElement("h3");
  title.className = "task-card__title";
  title.textContent = task.taskName || "Untitled task";

  const meta = document.createElement("div");
  meta.className = "task-card__meta";

  const dueSpan = document.createElement("span");
  dueSpan.textContent = "📅 " + formatDate(task.dueDate);

  const subjectBadge = document.createElement("span");
  const subject = task.subject || "Other";
  subjectBadge.className =
    "task-card__badge task-card__badge--subject " + getSubjectClass(subject);
  subjectBadge.textContent = subject;

  const priorityBadge = document.createElement("span");
  priorityBadge.className =
    "task-card__badge " + getPriorityClass(task.priority);
  priorityBadge.textContent = task.priority || "Medium";

  meta.append(dueSpan, subjectBadge, priorityBadge);
  body.append(title, meta);

  const actions = document.createElement("div");
  actions.className = "task-card__actions";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "task-card__delete";
  deleteBtn.setAttribute("aria-label", "Delete task");
  deleteBtn.textContent = "🗑";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  actions.appendChild(deleteBtn);
  li.append(checkboxWrap, body, actions);

  return li;
}

function renderTasks() {
  if (!taskList) return;
  taskList.innerHTML = "";
  tasks.forEach((task) => taskList.appendChild(renderTask(task)));
  updateProgress();
  updateEmptyState();
  renderCalendar();
}

// Very simple weekly calendar based on dueDate
function renderCalendar() {
  if (!calendarWeekEl) return;

  const today = new Date();
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push(d);
  }

  calendarWeekEl.innerHTML = "";

  const todayIso = today.toISOString().slice(0, 10);

  days.forEach((day) => {
    const iso = day.toISOString().slice(0, 10);
    const dayEl = document.createElement("div");
    dayEl.className =
      "calendar-day" + (iso === todayIso ? " calendar-day--today" : "");

    const label = document.createElement("div");
    label.className = "calendar-day__label";
    label.textContent = day.toLocaleDateString(undefined, {
      weekday: "short",
    });

    const dateEl = document.createElement("div");
    dateEl.className = "calendar-day__date";
    dateEl.textContent = day.getDate();

    const list = document.createElement("ul");
    list.className = "calendar-day__tasks";

    tasks
      .filter((t) => t.dueDate === iso)
      .forEach((t) => {
        const item = document.createElement("li");
        item.className =
          "calendar-task" + (t.completed ? " calendar-task--completed" : "");
        item.textContent = t.taskName;
        list.appendChild(item);
      });

    dayEl.append(label, dateEl, list);
    calendarWeekEl.appendChild(dayEl);
  });
}

// ---- CRUD operations ----
function createTask(taskName, dueDate, subject, priority) {
  const task = {
    id: generateId(),
    taskName: taskName.trim(),
    subject: subject || "Other",
    dueDate: dueDate || "",
    priority: priority || "Medium",
    completed: false,
  };

  tasks.push(task);
  saveTasksToStorage();
  renderTasks();
}

function toggleComplete(id) {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return;

  tasks[index].completed = !tasks[index].completed;
  saveTasksToStorage();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasksToStorage();
  renderTasks();
}

// ---- Form handling ----
function setDefaultDate() {
  if (!taskDateInput) return;
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  taskDateInput.value = `${y}-${m}-${d}`;
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = (taskTitleInput.value || "").trim();
    const dueDate = taskDateInput.value;
    const subject = taskSubjectSelect.value;
    const priority = taskPrioritySelect.value;

    if (!title) return;

    createTask(title, dueDate, subject, priority);
    taskTitleInput.value = "";
    setDefaultDate();
    taskTitleInput.focus();
  });
}

// ---- Tabs (visual only, logic is simple) ----
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const name = btn.getAttribute("data-tab");
    tabButtons.forEach((b) => b.classList.toggle("tab--active", b === btn));
    tabPanels.forEach((panel) =>
      panel.classList.toggle(
        "tab-panel--active",
        panel.getAttribute("data-tab-panel") === name
      )
    );
    if (name === "calendar") {
      renderCalendar();
    }
  });
});

// ---- Initial load ----
setDefaultDate();
loadTasksFromStorage();
renderTasks();
