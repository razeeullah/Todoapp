# To-Do App Project Documentation

## Project Overview
This is a full-stack To-Do application built for a semester project. It demonstrates the fundamental concepts of web development, including:
- **Frontend**: Responsive UI with glassmorphism design.
- **Backend**: RESTful API built with Node.js and Express.
- **Database**: Persistent storage using MySQL.

## Folder Structure
```
todo-app/
├── backend/
│   ├── .env               # Database credentials
│   ├── package.json       # Project dependencies
│   └── server.js          # Express server & API logic
├── frontend/
│   ├── index.html         # Main UI structure
│   ├── style.css          # Premium styling
│   └── script.js          # Frontend interaction logic
└── database/
    └── schema.sql         # MySQL database schema
```

## Setup Instructions

### 1. Database Setup
1. Open your MySQL client (e.g., MySQL Workbench or Command Line).
2. Run the commands in `database/schema.sql` to create the database and table.

### 2. Backend Setup
1. Navigate to the `backend` folder: `cd backend`.
2. Install dependencies: `npm install`.
3. Open `.env` and update `DB_PASS` with your MySQL password.
4. Start the server: `node server.js`.

### 3. Frontend Setup
1. Simply open `frontend/index.html` in any modern web browser.

## CRUD Mapping Table
| Operation | HTTP Method | Endpoint | Description |
|-----------|-------------|----------|-------------|
| Create    | POST        | `/api/todos` | Adds a new task to the database. |
| Read      | GET         | `/api/todos` | Retrieves all tasks from the database. |
| Update    | PUT         | `/api/todos/:id` | Toggles completion or updates task details. |
| Delete    | DELETE      | `/api/todos/:id` | Removes a task from the database. |

## Technical Explanation
- **Node.js/Express**: Handles incoming HTTP requests and interacts with the database using the `mysql2` driver.
- **CORS**: Enables the frontend (running on a different origin) to communicate with the backend.
- **Async/Await**: Used in JavaScript to handle asynchronous API calls gracefully.
- **CSS Transitions**: Provides the "premium" feel with smooth hover effects and animations.
