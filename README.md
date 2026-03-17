# Study Planner – MVP

A minimal **Study Planner** mobile-friendly web app for students. It provides **CRUD** (Create, Read, Update, Delete) for study tasks and uses **localStorage** so data survives refresh—no backend required.

## Features

- **Create** – Add study tasks via the form (task/assignment name).
- **Read** – View all tasks in a list; count shows progress (e.g. “2 of 5 tasks”).
- **Update** – Edit task text (pencil button) or mark as completed (checkmark).
- **Delete** – Remove tasks with the delete button when done.
- **Persistence** – Tasks are stored in the browser’s localStorage and remain after refresh.

## How to run

1. Open the project folder: `study-planner`
2. Serve the files with any local server (or open `index.html` in the browser).

**Option A – VS Code / Cursor**  
Use the “Live Server” extension and “Open with Live Server” on `index.html`.

**Option B – Node (npx)**  
From the `study-planner` folder:

```bash
npx serve .
```

Then open the URL shown (e.g. http://localhost:3000) in your browser, preferably on a phone or with DevTools device emulation for a mobile view.

**Option C – Open file directly**  
Double-click `index.html`. Note: some browsers restrict localStorage or scripts when using `file://`; if something doesn’t work, use Option A or B.

## Tech stack

- **HTML5** – Form, list, accessibility attributes.
- **CSS3** – Mobile-first layout, custom properties, basic animations.
- **JavaScript** – CRUD logic and localStorage read/write.

## Project structure

```
study-planner/
├── index.html   # Single page: form + task list
├── styles.css   # Mobile-first styles
├── app.js       # CRUD + localStorage
└── README.md    # This file
```

## Possible next steps

- Reminders / due dates  
- Sync (e.g. backend or cloud)  
- Categories or filters  
- Improved UI/UX and accessibility  

This MVP shows that the core idea is feasible and can be extended in later phases.
