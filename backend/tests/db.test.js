// Tests the two "real" queries directly against the database layer,
// using known seed-style data, per the assignment's requirement for
// a test that hits the DB layer directly.
const path = require('path');
const fs = require('fs');

const TEST_DB = path.join(__dirname, 'test-db.db');
if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
process.env.DB_PATH = TEST_DB;

const db = require('../src/db');

let boardId;
let todoId;
let doneId;

beforeAll(() => {
  boardId = db.prepare('INSERT INTO boards (name) VALUES (?)').run('QueryTest').lastInsertRowid;

  todoId = db
    .prepare('INSERT INTO columns (board_id, name, position) VALUES (?, ?, ?)')
    .run(boardId, 'To Do', 0).lastInsertRowid;

  doneId = db
    .prepare('INSERT INTO columns (board_id, name, position) VALUES (?, ?, ?)')
    .run(boardId, 'Done', 1).lastInsertRowid;

  const insertTask = db.prepare(
    `INSERT INTO tasks (column_id, title, priority, created_at) VALUES (?, ?, ?, ?)`
  );

  // 2 tasks in To Do, 1 in Done. Two High priority tasks with distinct timestamps.
  insertTask.run(todoId, 'Task A', 'High', '2026-01-01T10:00:00.000Z');
  insertTask.run(todoId, 'Task B', 'Low', '2026-01-02T10:00:00.000Z');
  insertTask.run(doneId, 'Task C', 'High', '2026-01-03T10:00:00.000Z');
});

afterAll(() => {
  db.close();
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  const wal = `${TEST_DB}-wal`;
  const shm = `${TEST_DB}-shm`;
  if (fs.existsSync(wal)) fs.unlinkSync(wal);
  if (fs.existsSync(shm)) fs.unlinkSync(shm);
});

test('tasks-per-column query returns correct counts for seeded data', () => {
  const rows = db
    .prepare(
      `SELECT c.id AS column_id, c.name AS column_name, COUNT(t.id) AS task_count
       FROM columns c
       LEFT JOIN tasks t ON t.column_id = c.id
       WHERE c.board_id = ?
       GROUP BY c.id
       ORDER BY c.position ASC`
    )
    .all(boardId);

  expect(rows).toEqual([
    { column_id: todoId, column_name: 'To Do', task_count: 2 },
    { column_id: doneId, column_name: 'Done', task_count: 1 },
  ]);
});

test('tasks-by-priority query returns High priority tasks, newest first', () => {
  const rows = db
    .prepare(
      `SELECT * FROM tasks WHERE priority = ? ORDER BY datetime(created_at) DESC`
    )
    .all('High');

  expect(rows.map((r) => r.title)).toEqual(['Task C', 'Task A']);
});
