const db = require('../db');

const PRIORITIES = ['Low', 'Medium', 'High'];

function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

// GET /api/tasks?priority=High&column_id=2
// Simple listing with optional filters. Used by the "filter by priority" UI feature.
function listTasks(req, res) {
  const { priority, column_id } = req.query;

  let sql = 'SELECT * FROM tasks WHERE 1 = 1';
  const params = [];

  if (priority) {
    if (!PRIORITIES.includes(priority)) {
      return badRequest(res, `priority must be one of ${PRIORITIES.join(', ')}`);
    }
    sql += ' AND priority = ?';
    params.push(priority);
  }

  if (column_id) {
    sql += ' AND column_id = ?';
    params.push(Number(column_id));
  }

  sql += ' ORDER BY created_at DESC';

  const tasks = db.prepare(sql).all(...params);
  res.json(tasks);
}

// POST /api/tasks
// { column_id, title, description?, priority? }
function createTask(req, res) {
  const { column_id, title, description, priority } = req.body || {};

  if (!title || !String(title).trim()) {
    return badRequest(res, 'Title is required');
  }
  if (!column_id) {
    return badRequest(res, 'column_id is required');
  }

  const column = db.prepare('SELECT * FROM columns WHERE id = ?').get(column_id);
  if (!column) {
    return badRequest(res, 'column_id does not reference an existing column');
  }

  const taskPriority = priority || 'Medium';
  if (!PRIORITIES.includes(taskPriority)) {
    return badRequest(res, `priority must be one of ${PRIORITIES.join(', ')}`);
  }

  const stmt = db.prepare(
    `INSERT INTO tasks (column_id, title, description, priority)
     VALUES (?, ?, ?, ?)`
  );
  const info = stmt.run(column_id, String(title).trim(), description || null, taskPriority);

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(task);
}

// PUT /api/tasks/:id
// { title?, description?, priority? }
function updateTask(req, res) {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, description, priority } = req.body || {};

  if (title !== undefined && !String(title).trim()) {
    return badRequest(res, 'Title cannot be empty');
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return badRequest(res, `priority must be one of ${PRIORITIES.join(', ')}`);
  }

  const updated = {
    title: title !== undefined ? String(title).trim() : existing.title,
    description: description !== undefined ? description : existing.description,
    priority: priority !== undefined ? priority : existing.priority,
  };

  db.prepare(
    'UPDATE tasks SET title = ?, description = ?, priority = ? WHERE id = ?'
  ).run(updated.title, updated.description, updated.priority, id);

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.json(task);
}

// DELETE /api/tasks/:id
function deleteTask(req, res) {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  res.status(204).send();
}

// PATCH /api/tasks/:id/move
// { column_id }
function moveTask(req, res) {
  const id = Number(req.params.id);
  const { column_id } = req.body || {};

  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }
  if (!column_id) {
    return badRequest(res, 'column_id is required');
  }
  const column = db.prepare('SELECT * FROM columns WHERE id = ?').get(column_id);
  if (!column) {
    return badRequest(res, 'column_id does not reference an existing column');
  }

  db.prepare('UPDATE tasks SET column_id = ? WHERE id = ?').run(column_id, id);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.json(task);
}

// GET /api/stats/tasks-per-column?board_id=1
// Required query #1: an aggregate, not a plain "get all rows".
function tasksPerColumn(req, res) {
  const boardId = Number(req.query.board_id);
  if (!boardId) {
    return badRequest(res, 'board_id query param is required');
  }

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

  res.json(rows);
}

// GET /api/tasks/by-priority?priority=High
// Required query #2: filtered + sorted, newest first.
function tasksByPriority(req, res) {
  const { priority } = req.query;
  if (!priority || !PRIORITIES.includes(priority)) {
    return badRequest(res, `priority query param must be one of ${PRIORITIES.join(', ')}`);
  }

  const rows = db
    .prepare(
      `SELECT * FROM tasks
       WHERE priority = ?
       ORDER BY datetime(created_at) DESC`
    )
    .all(priority);

  res.json(rows);
}

module.exports = {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  tasksPerColumn,
  tasksByPriority,
};
