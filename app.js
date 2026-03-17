/**
 * Study Planner MVP – CRUD + localStorage
 * Create, Read, Update, Delete for study tasks.
 */

const STORAGE_KEY = "study-planner-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");

/**
 * Read tasks from localStorage.
 * @returns {Array<{ id: string, text: string, completed: boolean, createdAt: number }>}
 */
function getTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * Write tasks to localStorage.
 * @param {Array<{ id: string, text: string, completed: boolean, createdAt: number }>} tasks
 */
function setTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Generate a simple unique id.
 */
function generateId() {
  return "task-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
}

/**
 * Update the task count label.
 * @param {number} total
 * @param {number} completed
 */
function updateTaskCount(total, completed) {
  if (total === 0) {
    taskCount.textContent = "0 tasks";
  } else if (completed === total) {
    taskCount.textContent = `${total} task${total === 1 ? "" : "s"} (all done)`;
  } else {
    taskCount.textContent = `${total - completed} of ${total} tasks`;
  }
}

/**
 * Toggle empty state visibility.
 * @param {boolean} isEmpty
 */
function setEmptyState(isEmpty) {
  emptyState.setAttribute("aria-hidden", String(!isEmpty));
}

/**
 * Render a single task as a list item.
 * @param {{ id: string, text: string, completed: boolean }} task
 */
function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task-list__item";
  li.setAttribute("data-id", task.id);
  li.setAttribute("data-completed", String(task.completed));

  const textSpan = document.createElement("span");
  textSpan.className = "task-list__text";
  textSpan.textContent = task.text;

  const actions = document.createElement("div");
  actions.className = "task-list__actions";

  const completeBtn = document.createElement("button");
  completeBtn.type = "button";
  completeBtn.className = "task-list__btn task-list__btn--complete";
  completeBtn.setAttribute("aria-label", task.completed ? "Mark as not completed" : "Mark as completed");
  completeBtn.textContent = task.completed ? "↩" : "✓";
  completeBtn.addEventListener("click", () => toggleComplete(task.id));

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "task-list__btn task-list__btn--edit";
  editBtn.setAttribute("aria-label", "Edit task");
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", () => startEdit(li, task));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "task-list__btn task-list__btn--delete";
  deleteBtn.setAttribute("aria-label", "Delete task");
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  actions.append(completeBtn, editBtn, deleteBtn);
  li.append(textSpan, actions);

  return li;
}

/**
 * Replace task text with an input for editing.
 */
function startEdit(li, task) {
  const textSpan = li.querySelector(".task-list__text");
  const actions = li.querySelector(".task-list__actions");

  const input = document.createElement("input");
  input.type = "text";
  input.className = "task-list__edit-input";
  input.value = task.text;
  input.setAttribute("aria-label", "Edit task text");

  const save = () => {
    const newText = input.value.trim();
    if (newText) {
      updateTask(task.id, newText);
    }
    li.replaceChildren(textSpan, actions);
    textSpan.textContent = newText || task.text;
  };

  input.addEventListener("blur", save);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      input.blur();
    }
    if (e.key === "Escape") {
      input.value = task.text;
      li.replaceChildren(textSpan, actions);
    }
  });

  li.replaceChildren(input, actions);
  input.focus();
  input.select();
}

/**
 * Create – add a new task.
 * @param {string} text
 */
function createTask(text) {
  const tasks = getTasks();
  const task = {
    id: generateId(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
  };
  tasks.push(task);
  setTasks(tasks);
  taskList.appendChild(renderTask(task));
  updateTaskCount(tasks.length, tasks.filter((t) => t.completed).length);
  setEmptyState(false);
}

/**
 * Read – load and render all tasks.
 */
function loadTasks() {
  const tasks = getTasks();
  taskList.innerHTML = "";
  tasks.forEach((task) => taskList.appendChild(renderTask(task)));
  const completed = tasks.filter((t) => t.completed).length;
  updateTaskCount(tasks.length, completed);
  setEmptyState(tasks.length === 0);
}

/**
 * Update – change text or completed state.
 * @param {string} id
 * @param {string} [newText]
 * @param {boolean} [completed]
 */
function updateTask(id, newText, completed) {
  const tasks = getTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return;

  if (typeof newText === "string") tasks[index].text = newText;
  if (typeof completed === "boolean") tasks[index].completed = completed;

  setTasks(tasks);
  loadTasks();
}

/**
 * Toggle completed state.
 * @param {string} id
 */
function toggleComplete(id) {
  const tasks = getTasks();
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    setTasks(tasks);
    loadTasks();
  }
}

/**
 * Delete – remove a task.
 * @param {string} id
 */
function deleteTask(id) {
  const tasks = getTasks().filter((t) => t.id !== id);
  setTasks(tasks);
  loadTasks();
}

/**
 * Form submit: create task.
 */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  createTask(text);
  input.value = "";
  input.focus();
});


loadTasks();
