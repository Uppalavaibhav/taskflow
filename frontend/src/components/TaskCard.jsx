import React from 'react';

const PRIORITY_CLASS = {
  High: 'priority-high',
  Medium: 'priority-medium',
  Low: 'priority-low',
};

export default function TaskCard({ task, columns, onEdit, onDelete, onMove }) {
  return (
    <div className="task-card">
      <div className="task-card-header">
        <span className={`priority-badge ${PRIORITY_CLASS[task.priority]}`}>
          {task.priority}
        </span>
        <span className="task-date">
          {new Date(task.created_at).toLocaleDateString()}
        </span>
      </div>

      <h4 className="task-title">{task.title}</h4>
      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-card-footer">
        <select
          className="move-select"
          value={task.column_id}
          onChange={(e) => onMove(task, Number(e.target.value))}
        >
          {columns.map((col) => (
            <option key={col.id} value={col.id}>
              Move to: {col.name}
            </option>
          ))}
        </select>

        <div className="task-actions">
          <button className="btn-link" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button className="btn-link btn-danger" onClick={() => onDelete(task)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
