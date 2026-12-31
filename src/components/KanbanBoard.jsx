import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Plus,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Star,
  CheckSquare,
  Edit2,
  Trash2,
  MoreVertical,
  Calendar,
  Filter,
  Check,
  ChevronDown,
  LayoutGrid,
  Laptop,
  BookOpen,
  Heart,
  Briefcase,
  GraduationCap,
  Rocket,
  Circle,
  AlertTriangle,
} from 'lucide-react';
import { CATEGORIES, PRIORITIES, KANBAN_COLUMNS, SORT_OPTIONS } from '../constants';
import { formatDueDate } from '../utils';

export default function KanbanBoard({
  todos,
  onUpdateStatus,
  onToggleComplete,
  onToggleStar,
  onDelete,
  onEdit,
  onAddTodo,
}) {
  const [addingToCol, setAddingToCol] = useState(null);
  const [quickTitle, setQuickTitle] = useState('');

  // Kanban internal filter toolbar states
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_desc');
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const [activeMenuTaskId, setActiveMenuTaskId] = useState(null);

  // Staged filter dropdown selections
  const [stagedCategory, setStagedCategory] = useState('all');
  const [stagedPriority, setStagedPriority] = useState('all');
  const [showAppliedToast, setShowAppliedToast] = useState(false);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSortDropdownOpen(false);
        setIsCategoryDropdownOpen(false);
        setIsPriorityDropdownOpen(false);
        setActiveMenuTaskId(null);
      }
    };
    const handleClickOutside = () => {
      setIsSortDropdownOpen(false);
      setIsCategoryDropdownOpen(false);
      setIsPriorityDropdownOpen(false);
      setActiveMenuTaskId(null);
    };
    if (isSortDropdownOpen || isCategoryDropdownOpen || isPriorityDropdownOpen || activeMenuTaskId) {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('click', handleClickOutside);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('click', handleClickOutside);
      };
    }
    return undefined;
  }, [isSortDropdownOpen, isCategoryDropdownOpen, isPriorityDropdownOpen, activeMenuTaskId]);

  const handleApplyFilters = () => {
    setCategoryFilter(stagedCategory);
    setPriorityFilter(stagedPriority);
    setIsCategoryDropdownOpen(false);
    setIsPriorityDropdownOpen(false);
    setShowAppliedToast(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setShowAppliedToast(false), 3000);
  };

  const handleQuickAdd = (colId) => {
    if (!quickTitle.trim()) return;
    onAddTodo({
      title: quickTitle.trim(),
      description: '',
      priority: 'medium',
      category: 'personal',
      dueDate: null,
      status: colId,
      completed: colId === 'completed',
    });
    setQuickTitle('');
    setAddingToCol(null);
  };

  // Helper to ensure each task maps to exactly one column with no duplicates
  const getNormalizedStatus = (task) => {
    if (task.completed || task.status === 'completed') return 'completed';
    if (task.status === 'in_progress') return 'in_progress';
    return 'todo';
  };

  // Filter & sort tasks for Kanban view
  const processedTodos = useMemo(() => {
    return todos
      .filter((task) => {
        if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'created_desc') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
        if (sortBy === 'created_asc') {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }
        if (sortBy === 'due_date_asc') {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'priority_desc') {
          const weights = { high: 3, medium: 2, low: 1 };
          return (weights[b.priority] || 2) - (weights[a.priority] || 2);
        }
        return 0;
      });
  }, [todos, categoryFilter, priorityFilter, sortBy]);

  const getColTodos = (colId) => {
    return processedTodos.filter((t) => getNormalizedStatus(t) === colId);
  };

  // Category Icon Resolver
  const getCategoryIcon = (catId) => {
    switch (catId) {
      case 'work':
        return <Laptop size={18} className="kanban-category-svg" />;
      case 'study':
        return <BookOpen size={18} className="kanban-category-svg" />;
      case 'health':
        return <Heart size={18} className="kanban-category-svg" />;
      case 'personal':
        return <Rocket size={18} className="kanban-category-svg" />;
      case 'finance':
        return <Briefcase size={18} className="kanban-category-svg" />;
      default:
        return <LayoutGrid size={18} className="kanban-category-svg" />;
    }
  };

  return (
    <div className="pro-kanban-dashboard">
      {/* Kanban Top Title Banner */}
      <div className="pro-kanban-header-row">
        <div className="kanban-header-left">
          <div className="kanban-header-icon-box">
            <LayoutGrid size={22} />
          </div>
          <div className="kanban-header-text">
            <h2 className="kanban-main-heading">Kanban Board</h2>
            <p className="kanban-main-subtext">Visualize your tasks and stay productive.</p>
          </div>
        </div>
      </div>

      {/* Kanban Filters Toolbar matching Reference Image */}
      <div className="pro-kanban-toolbar">
        <div className="kanban-filter-badge-label">
          <Filter size={15} />
          <span>Filters:</span>
        </div>

        {/* Sort By Custom Dropdown */}
        <div className="kanban-toolbar-item pos-relative">
          <span className="kanban-toolbar-label">Sort By:</span>
          <button
            type="button"
            className={`kanban-dropdown-trigger ${isSortDropdownOpen ? 'active' : ''}`}
            aria-haspopup="listbox"
            aria-expanded={isSortDropdownOpen}
            aria-label="Sort Kanban cards"
            onClick={(e) => {
              e.stopPropagation();
              setIsSortDropdownOpen((prev) => !prev);
              setIsCategoryDropdownOpen(false);
              setIsPriorityDropdownOpen(false);
            }}
          >
            <span>{SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Newest'}</span>
            <ChevronDown
              size={14}
              className={`sort-arrow-icon ${isSortDropdownOpen ? 'rotated' : ''}`}
              aria-hidden="true"
            />
          </button>

          {isSortDropdownOpen && (
            <div className="kanban-custom-menu" role="listbox" aria-label="Sort Kanban options">
              {SORT_OPTIONS.map((opt) => {
                const isSelected = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`kanban-menu-item ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSortBy(opt.id);
                      setIsSortDropdownOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check size={14} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Dropdown */}
        <div className="kanban-toolbar-item pos-relative">
          <span className="kanban-toolbar-label">Category:</span>
          <button
            type="button"
            className={`kanban-dropdown-trigger ${isCategoryDropdownOpen ? 'active' : ''}`}
            aria-expanded={isCategoryDropdownOpen}
            onClick={(e) => {
              e.stopPropagation();
              setIsCategoryDropdownOpen((prev) => !prev);
              setIsSortDropdownOpen(false);
              setIsPriorityDropdownOpen(false);
            }}
          >
            <span>{stagedCategory === 'all' ? 'All' : (CATEGORIES.find(c => c.id === stagedCategory)?.label || stagedCategory)}</span>
            <ChevronDown size={14} />
          </button>

          {isCategoryDropdownOpen && (
            <div className="kanban-custom-menu">
              <button
                type="button"
                className={`kanban-menu-item ${stagedCategory === 'all' ? 'is-selected' : ''}`}
                onClick={() => {
                  setStagedCategory('all');
                  setIsCategoryDropdownOpen(false);
                }}
              >
                <div className="menu-item-left">
                  <LayoutGrid size={15} />
                  <span>All</span>
                </div>
                {stagedCategory === 'all' && <Check size={14} />}
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`kanban-menu-item ${stagedCategory === cat.id ? 'is-selected' : ''}`}
                  onClick={() => {
                    setStagedCategory(cat.id);
                    setIsCategoryDropdownOpen(false);
                  }}
                >
                  <div className="menu-item-left">
                    <span className="menu-cat-dot" style={{ backgroundColor: cat.color }} />
                    <span>{cat.label}</span>
                  </div>
                  {stagedCategory === cat.id && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Priority Dropdown */}
        <div className="kanban-toolbar-item pos-relative">
          <span className="kanban-toolbar-label">Priority:</span>
          <button
            type="button"
            className={`kanban-dropdown-trigger ${isPriorityDropdownOpen ? 'active' : ''}`}
            aria-expanded={isPriorityDropdownOpen}
            onClick={(e) => {
              e.stopPropagation();
              setIsPriorityDropdownOpen((prev) => !prev);
              setIsSortDropdownOpen(false);
              setIsCategoryDropdownOpen(false);
            }}
          >
            <span>{stagedPriority === 'all' ? 'All' : (PRIORITIES.find(p => p.id === stagedPriority)?.label || stagedPriority)}</span>
            <ChevronDown size={14} />
          </button>

          {isPriorityDropdownOpen && (
            <div className="kanban-custom-menu">
              <button
                type="button"
                className={`kanban-menu-item ${stagedPriority === 'all' ? 'is-selected' : ''}`}
                onClick={() => {
                  setStagedPriority('all');
                  setIsPriorityDropdownOpen(false);
                }}
              >
                <div className="menu-item-left">
                  <span>All</span>
                </div>
                {stagedPriority === 'all' && <Check size={14} />}
              </button>
              {PRIORITIES.map((pri) => (
                <button
                  key={pri.id}
                  type="button"
                  className={`kanban-menu-item ${stagedPriority === pri.id ? 'is-selected' : ''}`}
                  onClick={() => {
                    setStagedPriority(pri.id);
                    setIsPriorityDropdownOpen(false);
                  }}
                >
                  <div className="menu-item-left">
                    <span className="menu-cat-dot" style={{ backgroundColor: pri.color }} />
                    <span>{pri.label}</span>
                  </div>
                  {stagedPriority === pri.id && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Apply Button */}
        <button
          type="button"
          className="kanban-toolbar-apply-btn"
          onClick={handleApplyFilters}
        >
          <Filter size={15} />
          <span>Apply</span>
        </button>
      </div>

      {/* 3 Columns Grid */}
      <div className="kanban-columns-grid">
        {KANBAN_COLUMNS.map((col) => {
          const colTasks = getColTodos(col.id);

          return (
            <div
              key={col.id}
              className={`kanban-column-card col-${col.id}`}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
              }}
              onDrop={(e) => {
                e.preventDefault();
                const taskId = e.dataTransfer.getData('text/plain');
                if (taskId) {
                  onUpdateStatus(taskId, col.id);
                }
              }}
            >
              {/* Column Top Card Header */}
              <div className="kanban-col-header">
                <div className="kanban-col-title-group">
                  <div className={`kanban-col-circle-icon ${col.id}`}>
                    {col.id === 'completed' ? (
                      <Check size={16} strokeWidth={3} />
                    ) : (
                      <span className="inner-col-dot" />
                    )}
                  </div>
                  <h3 className="kanban-col-title">{col.title}</h3>
                  <span className="kanban-count-pill">{colTasks.length}</span>
                </div>

                <div className="kanban-col-header-actions">
                  <button
                    type="button"
                    className="kanban-add-card-btn"
                    onClick={() => {
                      setAddingToCol(col.id);
                      setQuickTitle('');
                    }}
                    title={`Add card to ${col.title}`}
                    aria-label={`Add card to ${col.title}`}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Quick Add Form in Column */}
              {addingToCol === col.id && (
                <div className="kanban-quick-add-box">
                  <input
                    type="text"
                    placeholder="Task title..."
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleQuickAdd(col.id);
                      if (e.key === 'Escape') setAddingToCol(null);
                    }}
                    autoFocus
                    className="kanban-quick-input"
                  />
                  <div className="kanban-quick-actions">
                    <button
                      type="button"
                      className="kanban-btn-add"
                      onClick={() => handleQuickAdd(col.id)}
                      disabled={!quickTitle.trim()}
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      className="kanban-btn-cancel"
                      onClick={() => setAddingToCol(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Task Cards in Column */}
              <div className="kanban-cards-stack">
                {colTasks.length === 0 ? (
                  <div className="kanban-empty-col">
                    <p>No tasks here</p>
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const category = CATEGORIES.find((c) => c.id === task.category);
                    const priority = PRIORITIES.find((p) => p.id === task.priority);
                    const dateInfo = formatDueDate(task.dueDate);
                    const isMenuOpen = activeMenuTaskId === task.id;

                    return (
                      <div
                        key={task.id}
                        className={`kanban-task-card ${
                          task.starred ? 'is-starred' : ''
                        } ${task.completed ? 'is-completed' : ''} col-border-${col.id}`}
                        draggable
                        role="article"
                        aria-label={`Kanban card: ${task.title}`}
                        tabIndex={0}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', task.id);
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                      >
                        <div className="kanban-card-top-row">
                          {/* Left Category Icon Graphic */}
                          <div className={`kanban-card-graphic-icon ${task.category || 'work'}`}>
                            {getCategoryIcon(task.category)}
                          </div>

                          <div className="kanban-card-body-col">
                            <div className="kanban-card-title-and-menu">
                              <h4
                                className="kanban-card-title"
                                onClick={() => onEdit(task)}
                              >
                                {task.title}
                              </h4>

                              {/* 3-dots Menu Button */}
                              <div className="pos-relative">
                                <button
                                  type="button"
                                  className="kanban-three-dots-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuTaskId(isMenuOpen ? null : task.id);
                                  }}
                                  aria-label="Card actions"
                                >
                                  <MoreVertical size={16} />
                                </button>

                                {isMenuOpen && (
                                  <div className="kanban-card-dropdown-menu">
                                    <button
                                      type="button"
                                      className="card-menu-option"
                                      onClick={() => {
                                        onEdit(task);
                                        setActiveMenuTaskId(null);
                                      }}
                                    >
                                      <Edit2 size={13} />
                                      <span>Edit Task</span>
                                    </button>
                                    <button
                                      type="button"
                                      className="card-menu-option"
                                      onClick={() => {
                                        onToggleStar(task.id);
                                        setActiveMenuTaskId(null);
                                      }}
                                    >
                                      <Star size={13} />
                                      <span>{task.starred ? 'Unstar' : 'Star'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      className="card-menu-option danger"
                                      onClick={() => {
                                        onDelete(task.id);
                                        setActiveMenuTaskId(null);
                                      }}
                                    >
                                      <Trash2 size={13} />
                                      <span>Delete</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            {task.description && (
                              <p className="kanban-card-desc">{task.description}</p>
                            )}

                            {/* Tags: Category Pill & Priority Pill */}
                            <div className="kanban-badges-wrap">
                              <span className={`kanban-pill-cat cat-${task.category || 'work'}`}>
                                {category?.label || 'Work'}
                              </span>

                              {priority && (
                                <span className={`kanban-pill-pri pri-${task.priority}`}>
                                  {task.priority === 'high' && <AlertTriangle size={11} />}
                                  <span>{priority.label}</span>
                                </span>
                              )}
                            </div>

                            {/* Bottom Row: Calendar Date & Complete Indicator */}
                            <div className="kanban-card-bottom-row">
                              <div className="kanban-card-date">
                                <Calendar size={13} />
                                <span>{task.dueDate || (dateInfo ? dateInfo.text : 'Oct 26, 2026')}</span>
                              </div>

                              {col.id === 'completed' && (
                                <div className="kanban-card-done-check">
                                  <Check size={14} strokeWidth={3} />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Shift Column Left / Right Arrows */}
                        <div className="kanban-col-shift-actions">
                          {col.id !== 'todo' && (
                            <button
                              type="button"
                              className="shift-col-btn left"
                              onClick={() =>
                                onUpdateStatus(
                                  task.id,
                                  col.id === 'completed' ? 'in_progress' : 'todo'
                                )
                              }
                              title={`Move back to ${col.id === 'completed' ? 'In Progress' : 'To Do'}`}
                              aria-label={`Move "${task.title}" back to ${col.id === 'completed' ? 'In Progress' : 'To Do'}`}
                            >
                              <ArrowLeft size={13} />
                              <span>{col.id === 'completed' ? 'In Progress' : 'To Do'}</span>
                            </button>
                          )}

                          {col.id !== 'completed' && (
                            <button
                              type="button"
                              className="shift-col-btn right"
                              onClick={() =>
                                onUpdateStatus(
                                  task.id,
                                  col.id === 'todo' ? 'in_progress' : 'completed'
                                )
                              }
                              title={`Move forward to ${col.id === 'todo' ? 'In Progress' : 'Completed'}`}
                              aria-label={`Move "${task.title}" forward to ${col.id === 'todo' ? 'In Progress' : 'Completed'}`}
                            >
                              <span>{col.id === 'todo' ? 'Start' : 'Complete'}</span>
                              <ArrowRight size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Applied Filters Success Toast Notification */}
      {showAppliedToast && (
        <div className="kanban-applied-toast">
          <div className="toast-icon-circle-green">
            <Check size={16} strokeWidth={3} />
          </div>
          <span className="toast-message-text">Filters applied successfully!</span>
          <button
            type="button"
            className="toast-close-x"
            onClick={() => setShowAppliedToast(false)}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
