// Use a throwaway DB file for tests so we never touch the real taskflow.db.
const path = require('path');
const fs = require('fs');

const TEST_DB = path.join(__dirname, 'test-tasks.db');
if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
process.env.DB_PATH = TEST_DB;

const request = require('supertest');
const app = require('../src/server');
const db = require('../src/db');

let boardId;
let columnAId;
let columnBId;

beforeAll(() => {
  const board = db.prepare('INSERT INTO boards (name) VALUES (?)').run('Test Board');
  boardId = board.lastInsertRowid;

  columnAId = db
    .prepare('INSERT INTO columns (board_id, name, position) VALUES (?, ?, ?)')
    .run(boardId, 'To Do', 0).lastInsertRowid;

  columnBId = db
    .prepare('INSERT INTO columns (board_id, name, position) VALUES (?, ?, ?)')
    .run(boardId, 'In Progress', 1).lastInsertRowid;
});

afterAll(() => {
  db.close();
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  const wal = `${TEST_DB}-wal`;
  const shm = `${TEST_DB}-shm`;
  if (fs.existsSync(wal)) fs.unlinkSync(wal);
  if (fs.existsSync(shm)) fs.unlinkSync(shm);
});

describe('POST /api/tasks', () => {
  test('rejects a task with no title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ column_id: columnAId, description: 'no title here' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  test('rejects a task with only whitespace as title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ column_id: columnAId, title: '   ' });

    expect(res.status).toBe(400);
  });

  test('creates a task with a valid title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ column_id: columnAId, title: 'Write tests', priority: 'High' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Write tests');
    expect(res.body.priority).toBe('High');
    expect(res.body.column_id).toBe(columnAId);
  });
});

describe('PATCH /api/tasks/:id/move', () => {
  test('moving a task updates its column in the database', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ column_id: columnAId, title: 'Move me' });

    const taskId = created.body.id;

    const moved = await request(app)
      .patch(`/api/tasks/${taskId}/move`)
      .send({ column_id: columnBId });

    expect(moved.status).toBe(200);
    expect(moved.body.column_id).toBe(columnBId);

    // Confirm directly against the DB, not just the API response.
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    expect(row.column_id).toBe(columnBId);
  });

  test('returns 400 when moving to a non-existent column', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ column_id: columnAId, title: 'Stay put' });

    const res = await request(app)
      .patch(`/api/tasks/${created.body.id}/move`)
      .send({ column_id: 999999 });

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/tasks/:id', () => {
  test('deletes an existing task', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ column_id: columnAId, title: 'Delete me' });

    const del = await request(app).delete(`/api/tasks/${created.body.id}`);
    expect(del.status).toBe(204);

    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(created.body.id);
    expect(row).toBeUndefined();
  });
});
