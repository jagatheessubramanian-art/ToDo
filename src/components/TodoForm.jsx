import React, { useState, useRef } from 'react';
import { Plus, Send, Calendar, Tag, AlertCircle } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants';
import { parseNaturalLanguageInput } from '../utils';

export default function TodoForm({ onAddTodo, existingTodos = [], onOpenAdvanced }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('work');
  const [dueDate, setDueDate] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setErrorMessage('Please enter a task title');
      if (inputRef.current) inputRef.current.focus();
      return;
    }

    setErrorMessage('');

    // Natural language metadata parsing
    const detected = parseNaturalLanguageInput(trimmedTitle);
    let finalTitle = trimmedTitle;
    let finalPriority = priority;
    let finalCategory = category;
    let finalDueDate = dueDate;

    if (detected) {
      finalTitle = detected.title || trimmedTitle;
      if (detected.priority && priority === 'medium') finalPriority = detected.priority;
      if (detected.category && category === 'work') finalCategory = detected.category;
      if (detected.dueDate && !dueDate) finalDueDate = detected.dueDate;
    }

    onAddTodo({
      title: finalTitle,
      description: '',
      priority: finalPriority,
      category: finalCategory,
      dueDate: finalDueDate || 'Today, 6:00 PM',
      subtasks: [],
    });

    setTitle('');
    setPriority('medium');
    setCategory('work');
    setDueDate('');
  };

  const handlePlusClick = (e) => {
    e.preventDefault();
    if (title.trim()) {
      handleSubmit(e);
    } else if (onOpenAdvanced) {
      onOpenAdvanced();
    } else if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <form className="pro-task-composer-card" onSubmit={handleSubmit}>
      <div className="composer-inner-capsule">
        {/* Plus Icon inside gradient purple circle */}
        <button
          type="button"
          className="composer-plus-badge"
          onClick={handlePlusClick}
          title="Quick Add / Advanced"
          aria-label="Create or focus task input"
        >
          <Plus size={18} strokeWidth={2.6} />
        </button>

        {/* Text Input */}
        <input
          ref={inputRef}
          type="text"
          className="composer-pill-input"
          placeholder="Add a new task... (What needs to be done?)"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errorMessage) setErrorMessage('');
          }}
          aria-label="Add a new task"
        />

        {/* Add Task Pill Button */}
        <button
          type="submit"
          className="composer-add-pill-btn"
          disabled={!title.trim()}
        >
          <Send size={15} className="add-task-send-icon" />
          <span>Add Task</span>
        </button>
      </div>

      {errorMessage && (
        <div className="composer-error-banner">
          <AlertCircle size={14} />
          <span>{errorMessage}</span>
        </div>
      )}
    </form>
  );
}
