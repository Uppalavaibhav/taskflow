import React from 'react';
import TaskCard from './TaskCard.jsx';

export default function Column({ column, columns, onAddTask, onEditTask, onDeleteTask, onMoveTask }) {
  return (
    <div className="column">
      <div className="column-header">
        <h3>{column.name}</h3>
        <span className="task-count">{column.tasks.length}</span>
      </div>

      <div className="column-body">
        {column.tasks.length === 0 && (
          <p className="empty-hint">No tasks here.</p>
        )}
        {column.tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            columns={columns}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
            onMove={onMoveTask}
          />
        ))}
      </div>

      <button className="add-task-btn" onClick={() => onAddTask(column.id)}>
        + Add Task
      </button>
    </div>
  );
}
