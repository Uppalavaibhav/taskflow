import React from 'react';
import Column from './Column.jsx';

export default function Board({ columns, onAddTask, onEditTask, onDeleteTask, onMoveTask }) {
  return (
    <div className="board">
      {columns.map((column) => (
        <Column
          key={column.id}
          column={column}
          columns={columns}
          onAddTask={onAddTask}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onMoveTask={onMoveTask}
        />
      ))}
    </div>
  );
}
