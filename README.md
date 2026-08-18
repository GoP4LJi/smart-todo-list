# Smart To-Do List

A modern, fast, and responsive browser-based task management application built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and **Browser Local Storage**. Designed with clean productivity aesthetics, real-time metrics, progress tracking, dynamic sorting, and multi-criteria filters.

---

## 📸 Overview

```text
+-------------------------------------------------------------+
|  ✓ Smart Tasks                        [ 3 Active ]  [ 🌙 ]  |
|    Plan. Track. Complete.                                   |
+-------------------------------------------------------------+
|  [ Total: 8 ]   [ Completed: 5 ]   [ Pending: 3 ]  [ High: 1]
|  Completion Progress: 5 / 8 completed (63%) [==========---] |
+-------------------------------------------------------------+
|  +-- Create New Task -------------------------------------+ |
|  | Task Title: [ Build dataset pipeline                 ] | |
|  | Priority: [🔴 High]   Due Date: [ 2026-08-25 ] [Add Task]
+-------------------------------------------------------------+
|  [ 🔍 Search tasks by title or description...            ]  |
|  Filters: [All Tasks] [Active] [Completed] [High Priority]  |
|  Sort by: [Newest Added v]                                  |
+-------------------------------------------------------------+
|  [x] Implement data preprocessing    🔴 HIGH   📅 Aug 25   |
|  [ ] Train classification model      🟡 MEDIUM 📅 Aug 28   |
+-------------------------------------------------------------+
```

---

## ✨ Features

- **Task Management**: Create, edit, complete, uncomplete, and delete tasks.
- **Priority Tracking**: Color-coded badges for **Low** (Blue), **Medium** (Amber), and **High** (Rose) priorities.
- **Due Date System**: Integrated date pickers with automatic overdue badges for past deadlines.
- **Live Productivity Dashboard**:
  - Total Tasks, Completed Tasks, Pending Tasks, and High Priority counts.
  - Animated completion ratio progress bar (`X / Y completed (Z%)`).
  - Active tasks count in the header.
- **Instant Search**: Search tasks across both title and description in real-time as you type.
- **Dynamic Filters**: Instant filtering by *All Tasks*, *Active*, *Completed*, and *High Priority*.
- **Flexible Sorting**: Sort tasks dynamically by:
  - Newest Added
  - Oldest Added
  - Due Date (Earliest first)
  - Priority (High to Low)
  - Alphabetical (A-Z)
- **Edit Modal Dialog**: Clean modal allowing in-place editing of title, description, priority, and due dates.
- **Delete Confirmation Dialog**: Prevents accidental deletions with a safety confirmation prompt.
- **100% Local Storage Persistence**: All task creations, edits, checkbox toggles, and deletions survive page reloads and browser restarts.
- **Dark & Light Mode**: Built-in theme switcher with saved user preference.
- **Zero Frameworks / Zero Backend**: 100% pure vanilla browser implementation with no external runtime dependencies.

---

## 🛠️ Technologies Used

- **HTML5**: Semantic elements, accessible ARIA roles, high-contrast SVG vector icons.
- **CSS3**: Custom properties (CSS variables), glassmorphism (`backdrop-filter`), CSS Grid & Flexbox, responsive typography.
- **Vanilla JavaScript**: Pure ES6+ DOM manipulation, event delegation, state machine, and JSON serialization.
- **Browser Local Storage**: Client-side permanent data storage.

---

## 🚀 How to Run Locally

Because this project uses vanilla browser technologies, no build tools or package managers are required.

### Option 1: Direct in Browser
Open `index.html` directly in any modern web browser (Chrome, Safari, Firefox, Edge).

### Option 2: Run with Python HTTP Server
```bash
# In the smart-todo-list directory
python3 -m http.server 8080
```
Then visit `http://localhost:8080` in your web browser.

---

## 📁 File Structure

```text
smart-todo-list/
├── index.html       # Semantic HTML5 markup, dashboard cards, modal dialogs
├── style.css        # Design system, themes, progress bars, responsive layout
├── script.js        # Vanilla JS logic (CRUD, Local Storage, filters, sorting)
└── README.md        # Project documentation
```

---

## 👨‍💻 Author

Built by **Gopal Ji Tomar** (B.Tech CSE in AI & ML).
- Portfolio: [Gopal Ji Tomar Portfolio](../gopal-portfolio/index.html)
- GitHub: [@GoP4LJi](https://github.com/GoP4LJi)
