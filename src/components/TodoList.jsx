import React from 'react';
import TodoItem from './TodoItem';
import { CheckCircle2, SearchX } from 'lucide-react';

export default function TodoList({
  todos,
  onToggleComplete,
  onToggleStar,
  onCycleStatus,
  onRequestDelete,
  onEdit,
  isSearchingOrFiltered,
  onResetFilters,
}) {
  if (todos.length === 0) {
    if (isSearchingOrFiltered) {
      return (
        <div className="pro-empty-card">
          <div className="empty-icon-circle">
            <SearchX size={32} />
          </div>
          <h3 className="empty-heading">No tasks are there in your condition or filter</h3>
          <p className="empty-subtext">
            No matching tasks found. Try adjusting your search query or filter options.
          </p>
          <button className="reset-action-btn" onClick={onResetFilters}>
            Reset filters
          </button>
        </div>
      );
    }

    return (
      <div className="pro-empty-card">
        <div className="empty-icon-circle celebration">
          <CheckCircle2 size={36} />
        </div>
        <h3 className="empty-heading">You're all caught up!</h3>
        <p className="empty-subtext">
          No pending tasks. Relax or use the input box above to add a new task!
        </p>
      </div>
    );
  }

  return (
    <div className="pro-task-list-stack">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggleComplete={onToggleComplete}
          onToggleStar={onToggleStar}
          onCycleStatus={onCycleStatus}
          onRequestDelete={onRequestDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}
