/**
 * ==============================================================================
 * SMART TO-DO LIST - JAVASCRIPT LOGIC
 * Pure Vanilla JavaScript • Browser Local Storage • Zero Dependencies
 * ==============================================================================
 */

// Local Storage Keys
const STORAGE_KEY = "smart_tasks_portfolio_data";
const THEME_KEY = "smart_tasks_theme";

// Application State
const appState = {
  tasks: [],
  currentFilter: "all", // 'all' | 'active' | 'completed' | 'high'
  currentSort: "newest", // 'newest' | 'oldest' | 'dueDate' | 'priority' | 'alphabetical'
  searchQuery: "",
  taskToDeleteId: null,
  theme: "dark"
};

// ==============================================================================
// 1. INITIALIZATION
// ==============================================================================
document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
});

function initializeApp() {
  initTheme();
  loadTasks();
  initFormListeners();
  initSearchAndFilters();
  initModals();
  initDynamicYear();
  renderTasks();
  renderStats();
}

/* ==========================================================================
   2. LOCAL STORAGE (PERSISTENCE)
   ========================================================================== */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        appState.tasks = parsed;
        return;
      }
    }
  } catch (err) {
    console.error("Error loading tasks from LocalStorage:", err);
  }

  // Default starter tasks for first-time visitors
  appState.tasks = [
    {
      id: generateTaskId(),
      title: "Review Python machine learning algorithms",
      description: "Practice Linear Regression and Decision Tree models in Pandas & Scikit-Learn.",
      priority: "high",
      dueDate: getFutureDateString(2),
      completed: false,
      createdAt: Date.now() - 3600000 * 5
    },
    {
      id: generateTaskId(),
      title: "Build Supabase RPC endpoint for dashboard",
      description: "Connect PostgreSQL database queries to live charts and analytics cards.",
      priority: "medium",
      dueDate: getFutureDateString(5),
      completed: true,
      createdAt: Date.now() - 3600000 * 24
    },
    {
      id: generateTaskId(),
      title: "Practice Data Structures & Algorithms on LeetCode",
      description: "Solve daily binary search and two-pointer array problems.",
      priority: "low",
      dueDate: getFutureDateString(7),
      completed: false,
      createdAt: Date.now() - 3600000 * 2
    }
  ];
  saveTasks();
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.tasks));
  } catch (err) {
    console.error("Error saving tasks to LocalStorage:", err);
  }
}

function generateTaskId() {
  return "task_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
}

function getFutureDateString(daysInFuture) {
  const d = new Date();
  d.setDate(d.getDate() + daysInFuture);
  return d.toISOString().split("T")[0];
}

/* ==========================================================================
   3. THEME TOGGLE & PERSISTENCE
   ========================================================================== */
function initTheme() {
  const themeToggleBtn = document.getElementById("theme-toggle");
  if (!themeToggleBtn) return;

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  const initialTheme = savedTheme || (prefersLight ? "light" : "dark");

  setTheme(initialTheme);

  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    setTheme(next);
    showToast(`Switched to ${next} theme`);
  });
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {}
  appState.theme = theme;
}

/* ==========================================================================
   4. FORM & EVENT LISTENERS
   ========================================================================== */
function initFormListeners() {
  const addForm = document.getElementById("add-task-form");
  const titleInput = document.getElementById("task-title-input");
  const descInput = document.getElementById("task-desc-input");
  const prioritySelect = document.getElementById("task-priority-select");
  const dateInput = document.getElementById("task-date-input");

  if (!addForm || !titleInput) return;

  // Clear validation error on typing
  titleInput.addEventListener("input", () => {
    titleInput.classList.remove("has-error");
  });

  addForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const desc = descInput ? descInput.value.trim() : "";
    const priority = prioritySelect ? prioritySelect.value : "medium";
    const dueDate = dateInput ? dateInput.value : "";

    if (!title) {
      titleInput.classList.add("has-error");
      titleInput.focus();
      return;
    }

    addTask(title, desc, priority, dueDate);

    // Reset Form
    addForm.reset();
    if (prioritySelect) prioritySelect.value = "medium";
    titleInput.classList.remove("has-error");
    titleInput.focus();
  });
}

/* ==========================================================================
   5. CRUD OPERATIONS (CREATE, READ, UPDATE, DELETE)
   ========================================================================== */
function addTask(title, description, priority, dueDate) {
  const newTask = {
    id: generateTaskId(),
    title: title,
    description: description || "",
    priority: priority || "medium",
    dueDate: dueDate || "",
    completed: false,
    createdAt: Date.now()
  };

  appState.tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  renderStats();
  showToast("Task added successfully.");
}

function updateTask(id, title, description, priority, dueDate) {
  const taskIndex = appState.tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) return;

  appState.tasks[taskIndex].title = title;
  appState.tasks[taskIndex].description = description || "";
  appState.tasks[taskIndex].priority = priority || "medium";
  appState.tasks[taskIndex].dueDate = dueDate || "";

  saveTasks();
  renderTasks();
  renderStats();
  showToast("Task updated successfully.");
}

function deleteTask(id) {
  appState.tasks = appState.tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
  renderStats();
  showToast("Task deleted.");
}

function toggleTask(id) {
  const task = appState.tasks.find((t) => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  saveTasks();
  renderTasks();
  renderStats();

  if (task.completed) {
    showToast("Task marked complete!");
  } else {
    showToast("Task restored to active.");
  }
}

/* ==========================================================================
   6. SEARCH, FILTERS & SORTING
   ========================================================================== */
function initSearchAndFilters() {
  const searchInput = document.getElementById("search-input");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const sortSelect = document.getElementById("sort-select");

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      appState.searchQuery = e.target.value.trim().toLowerCase();
      renderTasks();
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      appState.currentFilter = filter;

      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      renderTasks();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      appState.currentSort = e.target.value;
      renderTasks();
    });
  }
}

function getFilteredAndSortedTasks() {
  let list = [...appState.tasks];

  // 1. Search Query Filter (Matches Title or Description)
  if (appState.searchQuery) {
    const q = appState.searchQuery;
    list = list.filter(
      (t) =>
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q))
    );
  }

  // 2. Status / Priority Filter
  if (appState.currentFilter === "active") {
    list = list.filter((t) => !t.completed);
  } else if (appState.currentFilter === "completed") {
    list = list.filter((t) => t.completed);
  } else if (appState.currentFilter === "high") {
    list = list.filter((t) => t.priority === "high");
  }

  // 3. Sorting
  const priorityWeight = { high: 3, medium: 2, low: 1 };

  list.sort((a, b) => {
    switch (appState.currentSort) {
      case "oldest":
        return a.createdAt - b.createdAt;
      case "dueDate":
        if (!a.dueDate && !b.dueDate) return b.createdAt - a.createdAt;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      case "priority":
        const weightA = priorityWeight[a.priority] || 0;
        const weightB = priorityWeight[b.priority] || 0;
        if (weightB !== weightA) return weightB - weightA;
        return b.createdAt - a.createdAt;
      case "alphabetical":
        return (a.title || "").localeCompare(b.title || "");
      case "newest":
      default:
        return b.createdAt - a.createdAt;
    }
  });

  return list;
}

/* ==========================================================================
   7. DOM RENDERING (TASKS & STATS)
   ========================================================================== */
function renderTasks() {
  const container = document.getElementById("tasks-main-container");
  if (!container) return;

  const tasksToDisplay = getFilteredAndSortedTasks();

  if (tasksToDisplay.length === 0) {
    if (appState.tasks.length === 0) {
      // Empty State 1: No tasks at all
      container.innerHTML = `
        <div class="empty-state-card">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 11 12 14 22 4"></polyline>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
          </div>
          <h3 class="empty-title">No tasks yet</h3>
          <p class="empty-desc">Add your first task above to start planning and tracking your work.</p>
        </div>
      `;
    } else {
      // Empty State 2: Filter/Search returned 0
      container.innerHTML = `
        <div class="empty-state-card">
          <div class="empty-icon" style="background: var(--priority-med-bg); color: var(--priority-med);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
          <h3 class="empty-title">No matching tasks found</h3>
          <p class="empty-desc">Try modifying your search keywords or switching filter tabs.</p>
        </div>
      `;
    }
    return;
  }

  container.innerHTML = "";

  tasksToDisplay.forEach((task) => {
    const card = createTaskCardElement(task);
    container.appendChild(card);
  });
}

function createTaskCardElement(task) {
  const card = document.createElement("article");
  card.className = `task-card ${task.completed ? "completed" : ""}`;
  card.setAttribute("data-task-id", task.id);

  // Formatted Due Date & Overdue Check
  let dueDateHtml = "";
  if (task.dueDate) {
    const isOverdue = !task.completed && isDatePast(task.dueDate);
    const dateFormatted = formatDisplayDate(task.dueDate);
    dueDateHtml = `
      <span class="badge-date ${isOverdue ? "overdue" : ""}" title="Due date: ${task.dueDate}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        <span>${isOverdue ? "Overdue: " : "Due: "}${dateFormatted}</span>
      </span>
    `;
  }

  // Priority Badge
  const priorityClass = `priority-${task.priority || "medium"}`;
  const priorityLabel = (task.priority || "medium").toUpperCase();

  // Created Date Formatted
  const createdDateStr = new Date(task.createdAt).toLocaleDateString([], {
    month: "short",
    day: "numeric"
  });

  card.innerHTML = `
    <div class="task-checkbox-wrap">
      <input 
        type="checkbox" 
        class="task-checkbox" 
        ${task.completed ? "checked" : ""} 
        aria-label="Mark task '${escapeHtml(task.title)}' as ${task.completed ? "incomplete" : "complete"}"
      >
    </div>

    <div class="task-body">
      <div class="task-header-row">
        <h3 class="task-title-text">${escapeHtml(task.title)}</h3>
      </div>
      ${task.description ? `<p class="task-desc-text">${escapeHtml(task.description)}</p>` : ""}
      
      <div class="task-meta-row">
        <span class="badge-priority ${priorityClass}">${priorityLabel}</span>
        ${dueDateHtml}
        <span class="badge-date" title="Created on ${new Date(task.createdAt).toLocaleString()}">
          <span>Added ${createdDateStr}</span>
        </span>
      </div>
    </div>

    <div class="task-actions">
      <button class="btn-icon btn-edit" aria-label="Edit task" title="Edit Task">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
      </button>
      <button class="btn-icon btn-delete" aria-label="Delete task" title="Delete Task">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
      </button>
    </div>
  `;

  // Bind Card Events
  const checkbox = card.querySelector(".task-checkbox");
  const editBtn = card.querySelector(".btn-edit");
  const deleteBtn = card.querySelector(".btn-delete");

  if (checkbox) {
    checkbox.addEventListener("change", () => toggleTask(task.id));
  }

  if (editBtn) {
    editBtn.addEventListener("click", () => openEditModal(task.id));
  }

  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => openDeleteModal(task.id));
  }

  return card;
}

function renderStats() {
  const total = appState.tasks.length;
  const completed = appState.tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const highPriority = appState.tasks.filter((t) => t.priority === "high" && !t.completed).length;

  const totalEl = document.getElementById("stat-total-tasks");
  const completedEl = document.getElementById("stat-completed-tasks");
  const pendingEl = document.getElementById("stat-pending-tasks");
  const highEl = document.getElementById("stat-high-tasks");
  const headerActiveEl = document.getElementById("header-active-count");

  const progressRatioEl = document.getElementById("progress-ratio-text");
  const progressFillEl = document.getElementById("progress-fill-bar");

  if (totalEl) totalEl.textContent = total;
  if (completedEl) completedEl.textContent = completed;
  if (pendingEl) pendingEl.textContent = pending;
  if (highEl) highEl.textContent = highPriority;
  if (headerActiveEl) headerActiveEl.textContent = `${pending} Active`;

  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  if (progressRatioEl) {
    progressRatioEl.textContent = `${completed} / ${total} completed (${percent}%)`;
  }
  if (progressFillEl) {
    progressFillEl.style.width = `${percent}%`;
  }
}

/* ==========================================================================
   8. MODALS (EDIT & DELETE)
   ========================================================================== */
function initModals() {
  // Edit Modal
  const editModal = document.getElementById("edit-modal");
  const closeEditBtn = document.getElementById("btn-close-edit-modal");
  const cancelEditBtn = document.getElementById("btn-cancel-edit");
  const editForm = document.getElementById("edit-task-form");
  const editTitleInput = document.getElementById("edit-title-input");

  if (closeEditBtn) closeEditBtn.addEventListener("click", closeEditModal);
  if (cancelEditBtn) cancelEditBtn.addEventListener("click", closeEditModal);

  if (editTitleInput) {
    editTitleInput.addEventListener("input", () => {
      editTitleInput.classList.remove("has-error");
    });
  }

  if (editForm) {
    editForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("edit-task-id").value;
      const title = document.getElementById("edit-title-input").value.trim();
      const desc = document.getElementById("edit-desc-input").value.trim();
      const priority = document.getElementById("edit-priority-select").value;
      const dueDate = document.getElementById("edit-date-input").value;

      if (!title) {
        if (editTitleInput) editTitleInput.classList.add("has-error");
        return;
      }

      updateTask(id, title, desc, priority, dueDate);
      closeEditModal();
    });
  }

  // Delete Modal
  const deleteModal = document.getElementById("delete-modal");
  const closeDeleteBtn = document.getElementById("btn-close-delete-modal");
  const cancelDeleteBtn = document.getElementById("btn-cancel-delete");
  const confirmDeleteBtn = document.getElementById("btn-confirm-delete");

  if (closeDeleteBtn) closeDeleteBtn.addEventListener("click", closeDeleteModal);
  if (cancelDeleteBtn) cancelDeleteBtn.addEventListener("click", closeDeleteModal);

  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", () => {
      if (appState.taskToDeleteId) {
        deleteTask(appState.taskToDeleteId);
        closeDeleteModal();
      }
    });
  }

  // Dismiss modals on backdrop click
  [editModal, deleteModal].forEach((modal) => {
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          closeEditModal();
          closeDeleteModal();
        }
      });
    }
  });

  // Dismiss modals on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeEditModal();
      closeDeleteModal();
    }
  });
}

function openEditModal(taskId) {
  const task = appState.tasks.find((t) => t.id === taskId);
  if (!task) return;

  const modal = document.getElementById("edit-modal");
  const idInput = document.getElementById("edit-task-id");
  const titleInput = document.getElementById("edit-title-input");
  const descInput = document.getElementById("edit-desc-input");
  const prioritySelect = document.getElementById("edit-priority-select");
  const dateInput = document.getElementById("edit-date-input");

  if (!modal) return;

  if (idInput) idInput.value = task.id;
  if (titleInput) {
    titleInput.value = task.title;
    titleInput.classList.remove("has-error");
  }
  if (descInput) descInput.value = task.description || "";
  if (prioritySelect) prioritySelect.value = task.priority || "medium";
  if (dateInput) dateInput.value = task.dueDate || "";

  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  if (titleInput) titleInput.focus();
}

function closeEditModal() {
  const modal = document.getElementById("edit-modal");
  if (modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
}

function openDeleteModal(taskId) {
  const task = appState.tasks.find((t) => t.id === taskId);
  if (!task) return;

  appState.taskToDeleteId = taskId;

  const modal = document.getElementById("delete-modal");
  const titleEl = document.getElementById("delete-task-title");

  if (titleEl) {
    titleEl.textContent = `"${task.title}"`;
  }

  if (modal) {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
}

function closeDeleteModal() {
  appState.taskToDeleteId = null;
  const modal = document.getElementById("delete-modal");
  if (modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
}

/* ==========================================================================
   9. DATE FORMATTING HELPERS
   ========================================================================== */
function formatDisplayDate(dateString) {
  if (!dateString) return "";
  const parts = dateString.split("-");
  if (parts.length !== 3) return dateString;

  const dateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  return dateObj.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function isDatePast(dateString) {
  if (!dateString) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dateString.split("-");
  const due = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  due.setHours(0, 0, 0, 0);

  return due < today;
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ==========================================================================
   10. TOAST NOTIFICATION UTILITY
   ========================================================================== */
function showToast(message, duration = 2800) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      if (container.contains(toast)) container.removeChild(toast);
    }, 300);
  }, duration);
}

/* ==========================================================================
   11. DYNAMIC CURRENT YEAR
   ========================================================================== */
function initDynamicYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}
