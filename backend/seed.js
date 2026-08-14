// Wipes and re-seeds the database with one board, three columns, and a
// handful of sample tasks so the app isn't empty on first run.
const db = require('./src/db');

db.exec('DELETE FROM tasks');
db.exec('DELETE FROM columns');
db.exec('DELETE FROM boards');
db.exec("DELETE FROM sqlite_sequence WHERE name IN ('tasks', 'columns', 'boards')");

const insertBoard = db.prepare('INSERT INTO boards (name) VALUES (?)');
const insertColumn = db.prepare(
  'INSERT INTO columns (board_id, name, position) VALUES (?, ?, ?)'
);
const insertTask = db.prepare(
  `INSERT INTO tasks (column_id, title, description, priority, created_at)
   VALUES (?, ?, ?, ?, ?)`
);

const boardId = insertBoard.run('TaskFlow Demo Board').lastInsertRowid;

const todoId = insertColumn.run(boardId, 'To Do', 0).lastInsertRowid;
const inProgressId = insertColumn.run(boardId, 'In Progress', 1).lastInsertRowid;
const doneId = insertColumn.run(boardId, 'Done', 2).lastInsertRowid;

const now = Date.now();
const daysAgo = (n) => new Date(now - n * 24 * 60 * 60 * 1000).toISOString();

const tasks = [
  [todoId, 'Fix login page', 'Password reset link is broken', 'High', daysAgo(1)],
  [todoId, 'Update documentation', 'README is out of date', 'Low', daysAgo(3)],
  [inProgressId, 'Build API', 'Task CRUD endpoints', 'Medium', daysAgo(2)],
  [inProgressId, 'Design database schema', 'Boards/Columns/Tasks tables', 'High', daysAgo(4)],
  [doneId, 'Setup database', 'SQLite file + schema applied', 'High', daysAgo(5)],
  [doneId, 'Project scaffolding', 'Backend + frontend folders created', 'Low', daysAgo(6)],
];

for (const t of tasks) {
  insertTask.run(...t);
}

console.log(`Seeded board #${boardId} with ${tasks.length} tasks across 3 columns.`);
