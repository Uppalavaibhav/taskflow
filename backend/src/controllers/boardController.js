const db = require('../db');

// GET /api/boards/:id - board with its columns and tasks nested
function getBoard(req, res) {
  const boardId = Number(req.params.id);
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(boardId);

  if (!board) {
    return res.status(404).json({ error: 'Board not found' });
  }

  const columns = db
    .prepare('SELECT * FROM columns WHERE board_id = ? ORDER BY position ASC')
    .all(boardId);

  const taskStmt = db.prepare(
    'SELECT * FROM tasks WHERE column_id = ? ORDER BY created_at DESC'
  );

  board.columns = columns.map((col) => ({
    ...col,
    tasks: taskStmt.all(col.id),
  }));

  res.json(board);
}

// GET /api/boards - list all boards (small helper, not a core requirement but handy)
function listBoards(req, res) {
  const boards = db.prepare('SELECT * FROM boards').all();
  res.json(boards);
}

module.exports = { getBoard, listBoards };
