import React from 'react';
import {
  Check,
  Calendar,
  Edit2,
  Trash2,
} from 'lucide-react';
import { PRIORITIES } from '../constants';
import { formatDueDate } from '../utils';

export default function TodoItem({
  todo,
  onToggleComplete,
  onToggleStar,
  onCycleStatus,
  onRequestDelete,
  onEdit,
}) {
  const priority = PRIORITIES.find((p) => p.id === todo.priority) || PRIORITIES[1];
  const dateInfo = formatDueDate(todo.dueDate);

  // Status label for cycle button
  const statusLabel =
    todo.completed || todo.status === 'completed'
      ? 'Done'
      : todo.status === 'in_progress'
      ? 'In Progress'
      : 'To Do';

  const categoryLabel = todo.category ? todo.category.charAt(0).toUpperCase() + todo.category.slice(1) : null;

  return (
    <div
      className={`pro-task-row-card ${todo.completed ? 'is-completed' : ''}`}
      tabIndex={0}
      role="article"
      aria-label={`Task: ${todo.title}`}
    >
      <div className="task-row-content">
        {/* Rounded Glass Checkbox */}
        <button
          type="button"
          className={`pro-checkbox-btn ${todo.completed ? 'checked' : ''}`}
          onClick={() => onToggleComplete(todo.id)}
          aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {todo.completed && <Check size={15} strokeWidth={3} className="check-icon" />}
        </button>

        {/* Task Title & Due Date */}
        <div className="task-info-col" onClick={() => onToggleComplete(todo.id)}>
          <span className={`task-title-text ${todo.completed ? 'strikethrough' : ''}`}>
            {todo.title}
          </span>
          <div className="task-date-strip">
            <Calendar size={13} className="task-calendar-icon" />
            <span className="task-date-label">
              {todo.dueDate || (dateInfo ? dateInfo.text : 'Today')}
            </span>
            {categoryLabel && (
              <span className={`task-category-tag cat-${todo.category}`}>
                {categoryLabel}
              </span>
            )}
            {todo.priority && todo.priority !== 'medium' && (
              <span className={`task-priority-mini-tag pri-${todo.priority}`}>
                {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
              </span>
            )}
          </div>
        </div>

        {/* Priority / Completed Tag Badge */}
        <div className="task-status-badge-wrap">
          <button
            type="button"
            className={`pro-status-pill ${
              todo.completed
                ? 'pill-completed'
                : todo.priority === 'high'
                ? 'pill-high'
                : todo.priority === 'medium'
                ? 'pill-medium'
                : 'pill-low'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              if (onCycleStatus) onCycleStatus(todo.id);
            }}
            title="Click to cycle status"
          >
            {statusLabel}
          </button>
        </div>

        {/* Edit & Delete Action Buttons */}
        <div className="task-actions-cluster">
          <button
            type="button"
            className="pro-action-btn edit-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(todo);
            }}
            title="Edit task"
            aria-label="Edit task"
          >
            <Edit2 size={15} />
          </button>

          <button
            type="button"
            className="pro-action-btn delete-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onRequestDelete(todo.id);
            }}
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
