import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Tag,
  AlertCircle,
  AlignLeft,
  Check,
  Star,
  Plus,
  Trash2,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants';

export default function EditTodoModal({ todo, isOpen, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('personal');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('todo');
  const [starred, setStarred] = useState(false);
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');

  useEffect(() => {
    if (todo) {
      setTitle(todo.title || '');
      setDescription(todo.description || '');
      setPriority(todo.priority || 'medium');
      setCategory(todo.category || 'personal');
      setDueDate(todo.dueDate || '');
      const currentStatus =
        todo.status || (todo.completed ? 'completed' : 'todo');
      setStatus(currentStatus);
      setStarred(!!todo.starred);
      setSubtasks(todo.subtasks || []);
    }
  }, [todo]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !todo) return null;

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { id: Date.now().toString(36), title: newSubtask.trim(), completed: false },
    ]);
    setNewSubtask('');
  };

  const handleRemoveSubtask = (subId) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== subId));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const isCompleted = status === 'completed';

    onSave({
      ...todo,
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      dueDate: dueDate || null,
      status,
      completed: isCompleted,
      starred,
      subtasks,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop edit-task-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-container pro-edit-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-dialog-title"
      >
        {/* Modal Header */}
        <div className="pro-edit-header">
          <div className="pro-edit-title-group">
            <h2 id="edit-dialog-title" className="pro-edit-title">
              Edit Task
            </h2>
            <button
              type="button"
              className={`pro-edit-star-btn ${starred ? 'is-starred' : ''}`}
              onClick={() => setStarred(!starred)}
              title={starred ? 'Starred task' : 'Star this task'}
              aria-label={starred ? 'Unstar task' : 'Star task'}
            >
              <Star size={18} className={starred ? 'star-filled' : ''} />
            </button>
          </div>

          <button
            type="button"
            className="pro-edit-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="pro-edit-form">
          {/* Task Title */}
          <div className="pro-edit-field">
            <label className="pro-edit-label" htmlFor="edit-title">
              Task Title
            </label>
            <input
              id="edit-title"
              type="text"
              className="pro-edit-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title..."
              required
            />
          </div>

          {/* Notes / Details */}
          <div className="pro-edit-field">
            <label className="pro-edit-label" htmlFor="edit-desc">
              <AlignLeft size={14} className="label-icon" /> Notes / Details
            </label>
            <textarea
              id="edit-desc"
              className="pro-edit-textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details, notes, or links..."
            />
          </div>

          {/* Checklist Steps */}
          <div className="pro-edit-field">
            <label className="pro-edit-label" htmlFor="edit-subtask-input">Checklist Steps</label>
            <div className="pro-edit-subtask-row">
              <input
                id="edit-subtask-input"
                type="text"
                placeholder="Add subtask step..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                className="pro-edit-input subtask-field"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
              />
              <button
                type="button"
                className="pro-edit-add-step-btn"
                onClick={handleAddSubtask}
                disabled={!newSubtask.trim()}
              >
                <Plus size={15} /> <span>Add</span>
              </button>
            </div>

            {subtasks.length > 0 && (
              <div className="pro-edit-subtasks-chip-list">
                {subtasks.map((st) => (
                  <div key={st.id} className="pro-subtask-chip">
                    <span className="subtask-chip-text">{st.title}</span>
                    <button
                      type="button"
                      className="subtask-chip-delete"
                      onClick={() => handleRemoveSubtask(st.id)}
                      title="Remove step"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category & Priority Grid */}
          <div className="pro-edit-row-grid">
            <div className="pro-edit-field">
              <label className="pro-edit-label" htmlFor="edit-category">
                <Tag size={13} className="label-icon" aria-hidden="true" /> Category
              </label>
              <div className="pro-edit-select-wrapper">
                <select
                  id="edit-category"
                  className="pro-edit-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="select-dropdown-arrow" />
              </div>
            </div>

            <div className="pro-edit-field">
              <label className="pro-edit-label" htmlFor="edit-priority">
                <AlertCircle size={13} className="label-icon" aria-hidden="true" /> Priority
              </label>
              <div className="pro-edit-select-wrapper">
                <select
                  id="edit-priority"
                  className="pro-edit-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="select-dropdown-arrow" />
              </div>
            </div>
          </div>

          {/* State & Due Date Grid */}
          <div className="pro-edit-row-grid">
            <div className="pro-edit-field">
              <label className="pro-edit-label" htmlFor="edit-state">
                <CheckCircle2 size={13} className="label-icon" aria-hidden="true" /> State
              </label>
              <div className="pro-edit-select-wrapper">
                <select
                  id="edit-state"
                  className="pro-edit-select"
                  value={status}
                  onChange={handleStatusChange}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Complete</option>
                </select>
                <ChevronDown size={14} className="select-dropdown-arrow" />
              </div>
            </div>

            <div className="pro-edit-field">
              <label className="pro-edit-label" htmlFor="edit-due-date">
                <Calendar size={13} className="label-icon" /> Due Date
              </label>
              <input
                id="edit-due-date"
                type="text"
                className="pro-edit-input date-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="Tomorrow, 10:00 AM"
              />
            </div>
          </div>

          {/* Action Buttons: Cancel & Save Changes */}
          <div className="pro-edit-actions">
            <button
              type="button"
              className="pro-edit-cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pro-edit-save-btn"
              disabled={!title.trim()}
            >
              <Check size={16} strokeWidth={2.6} />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
