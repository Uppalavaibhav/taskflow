const express = require('express');
const {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  tasksPerColumn,
  tasksByPriority,
} = require('../controllers/taskController');

const router = express.Router();

// NOTE: specific routes before the more generic '/:id' style ones.
router.get('/by-priority', tasksByPriority);
router.get('/', listTasks);
router.post('/', createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/move', moveTask);

module.exports = router;
