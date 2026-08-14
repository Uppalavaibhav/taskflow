# TaskFlow

A small Trello-style task board. React frontend, Node.js/Express backend, SQLite database.

```
taskflow/
├── backend/     Express API + SQLite (schema.sql, seed.js, tests/)
├── frontend/    React app (Vite)
└── README.md
```

## Requirements

- Node.js 18+
- npm

## Setup (from a fresh clone)

### 1. Backend

```bash
cd backend
npm install
npm run seed      # creates taskflow.db, applies schema.sql, inserts sample data
npm run dev        # starts the API on http://localhost:4000
```

Run the tests:

```bash
npm test
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev        # starts the app on http://localhost:5173
```

Open http://localhost:5173. The frontend talks to the backend at `http://localhost:4000/api`
by default — override with a `VITE_API_URL` env var (see `.env.example`) if you deploy
the backend elsewhere.

## Database

`backend/schema.sql` holds the schema: `boards → columns → tasks`, with a foreign key from
`tasks.column_id → columns.id` and `columns.board_id → boards.id`, `NOT NULL` on required
fields, and a `CHECK` constraint on `priority`.

Two queries beyond simple "get all rows", both in `src/controllers/taskController.js`:

- `tasksPerColumn` (`GET /api/stats/tasks-per-column?board_id=1`) — count of tasks per
  column on a board, via `GROUP BY` + `LEFT JOIN` so empty columns still show `0`.
- `tasksByPriority` (`GET /api/tasks/by-priority?priority=High`) — tasks with a given
  priority, newest first.

`backend/seed.js` resets and re-seeds one board, three columns ("To Do", "In Progress",
"Done"), and six sample tasks so the app isn't empty on first run.

## API

| Method | Path                              | Description                          |
|--------|-----------------------------------|---------------------------------------|
| GET    | `/api/boards/:id`                 | Board with nested columns + tasks    |
| GET    | `/api/tasks?priority=High`        | List tasks, optional priority filter |
| POST   | `/api/tasks`                      | Create a task                        |
| PUT    | `/api/tasks/:id`                  | Edit a task                          |
| DELETE | `/api/tasks/:id`                  | Delete a task                        |
| PATCH  | `/api/tasks/:id/move`             | Move a task to another column        |
| GET    | `/api/stats/tasks-per-column`     | Task count per column                |
| GET    | `/api/tasks/by-priority`          | Tasks by priority, newest first      |

Title is required and validated on the backend (empty/whitespace-only titles are
rejected with `400`), not just in the React form.

## Tests

`backend/tests/` — run with `npm test` in `backend/`:

- `tasks.test.js` — API-level tests via supertest: rejects a task with no title, moves a
  task between columns and confirms the change against the DB directly, deletes a task.
- `db.test.js` — hits the database layer directly with known seed-style data to check the
  `tasks-per-column` and `tasks-by-priority` queries return the expected rows.

## Decisions & assumptions

- Used `better-sqlite3` for a synchronous API — no async/await noise for what's a small,
  single-process app, and it made the tests simpler to reason about.
- Move is a dropdown per the assignment's note that a working control beats a broken
  drag-and-drop — kept the time budget for the database/validation/tests side instead.
- Single hardcoded board (`id = 1`, seeded by `seed.js`) since multi-board management was
  explicitly out of scope; `GET /api/boards` exists as a small extra in case it's useful.
- Text search by title (listed as a nice-to-have) was left out to keep the core solid;
  the `GET /api/tasks?priority=` filter already demonstrates backend-side filtering and
  could be extended with a `?search=` param the same way.
- With more time: optimistic UI updates instead of a full board refetch after every
  mutation, a "task count per column" badge (stretch goal), and deploying a live demo link.

Time spent: roughly a day and a half across backend, frontend, and tests.
