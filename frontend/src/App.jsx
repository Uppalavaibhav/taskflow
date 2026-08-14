import React, { useEffect, useMemo, useState } from 'react';
import Board from './components/Board.jsx';
import TaskModal from './components/TaskModal.jsx';
import { api } from './services/api.js';

const BOARD_ID = 1; // Single board for this take-home; no multi-board UI needed.

export default function App() {
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Modal state: null = closed, { mode: 'create', columnId } or { mode: 'edit', task }
  const [modalState, setModalState] = useState(null);

  useEffect(() => {
    loadBoard();
  }, []);

  async function loadBoard() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getBoard(BOARD_ID);
      setBoard(data);
    } catch (err) {
      setError(
        `Could not load the board. Is the backend running? (${err.message})`
      );
    } finally {
      setLoading(false);
    }
  }

  const filteredColumns = useMemo(() => {
    if (!board) return [];
    if (priorityFilter === 'All') return board.columns;
    return board.columns.map((col) => ({
      ...col,
      tasks: col.tasks.filter((t) => t.priority === priorityFilter),
    }));
  }, [board, priorityFilter]);

  function openCreateModal(columnId) {
    setModalState({ mode: 'create', columnId });
  }

  function openEditModal(task) {
    setModalState({ mode: 'edit', task });
  }

  function closeModal() {
    setModalState(null);
  }

  async function handleSaveTask(values) {
    if (modalState.mode === 'create') {
      await api.createTask({ ...values, column_id: modalState.columnId });
    } else {
      await api.updateTask(modalState.task.id, values);
    }
    closeModal();
    await loadBoard();
  }

  async function handleDeleteTask(task) {
    const confirmed = window.confirm(`Delete "${task.title}"? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await api.deleteTask(task.id);
      await loadBoard();
    } catch (err) {
      setError(`Could not delete task: ${err.message}`);
    }
  }

  async function handleMoveTask(task, newColumnId) {
    if (newColumnId === task.column_id) return;
    try {
      await api.moveTask(task.id, newColumnId);
      await loadBoard();
    } catch (err) {
      setError(`Could not move task: ${err.message}`);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>TaskFlow</h1>
        <div className="filter-control">
          <label htmlFor="priority-filter">Filter:</label>
          <select
            id="priority-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          {error}
          <button className="btn-link" onClick={loadBoard}>
            Retry
          </button>
        </div>
      )}

      {loading && <p className="loading-hint">Loading board…</p>}

      {!loading && board && (
        <Board
          columns={filteredColumns}
          onAddTask={openCreateModal}
          onEditTask={openEditModal}
          onDeleteTask={handleDeleteTask}
          onMoveTask={handleMoveTask}
        />
      )}

      {modalState && (
        <TaskModal
          initialTask={modalState.mode === 'edit' ? modalState.task : null}
          defaultColumnId={
            modalState.mode === 'edit' ? modalState.task.column_id : modalState.columnId
          }
          onSave={handleSaveTask}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
