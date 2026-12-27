import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutGrid,
  Clock,
  CheckCircle2,
  ChevronDown,
  SlidersHorizontal,
  X,
  Check,
} from 'lucide-react';
import { SORT_OPTIONS, CATEGORIES, PRIORITIES } from '../constants';

export default function TodoFilters({
  statusFilter,
  onStatusFilterChange,
  categoryFilter = 'all',
  onCategoryFilterChange,
  priorityFilter = 'all',
  onPriorityFilterChange,
  sortBy,
  onSortByChange,
  counts,
}) {
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const sortMenuRef = useRef(null);

  useEffect(() => {
    if (!isSortMenuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target)) {
        setIsSortMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsSortMenuOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSortMenuOpen]);

  const activeSortLabel = SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Newest';

  // Staged filter selections before user clicks "Apply"
  const [selectedCategory, setSelectedCategory] = useState(categoryFilter);
  const [selectedPriority, setSelectedPriority] = useState(priorityFilter);

  // Sync internal staged state whenever parent filters reset or change externally
  useEffect(() => {
    setSelectedCategory(categoryFilter);
  }, [categoryFilter]);

  useEffect(() => {
    setSelectedPriority(priorityFilter);
  }, [priorityFilter]);

  const hasActiveFilters =
    (categoryFilter && categoryFilter !== 'all') ||
    (priorityFilter && priorityFilter !== 'all');

  const handleApply = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (onCategoryFilterChange) onCategoryFilterChange(selectedCategory);
    if (onPriorityFilterChange) onPriorityFilterChange(selectedPriority);
  };

  const handleReset = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSelectedCategory('all');
    setSelectedPriority('all');
    if (onCategoryFilterChange) onCategoryFilterChange('all');
    if (onPriorityFilterChange) onPriorityFilterChange('all');
  };

  return (
    <div className="pro-filters-container">
      <div className="pro-filters-toolbar-row">
        {/* Segmented Filter Pills */}
        <div className="pro-filter-tabs-group">
          <button
            type="button"
            className={`filter-pill-tab ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => onStatusFilterChange('all')}
          >
            <LayoutGrid size={15} />
            <span>All</span>
          </button>

          <button
            type="button"
            className={`filter-pill-tab ${statusFilter === 'active' ? 'active' : ''}`}
            onClick={() => onStatusFilterChange('active')}
          >
            <Clock size={15} />
            <span>Pending</span>
          </button>

          <button
            type="button"
            className={`filter-pill-tab ${statusFilter === 'completed' ? 'active' : ''}`}
            onClick={() => onStatusFilterChange('completed')}
          >
            <CheckCircle2 size={15} />
            <span>Completed</span>
          </button>
        </div>

        {/* Sort By Custom Glass Dropdown & Filter Settings Button */}
        <div className="pro-sort-controls-group">
          <div className="pro-sort-dropdown-wrap custom-sort-wrap" ref={sortMenuRef}>
            <span className="sort-label">Sort by:</span>
            <button
              type="button"
              className={`pro-sort-trigger-btn ${isSortMenuOpen ? 'is-open' : ''}`}
              onClick={() => setIsSortMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isSortMenuOpen}
              aria-label={`Sort tasks by ${activeSortLabel}`}
            >
              <span className="pro-sort-trigger-text">{activeSortLabel}</span>
              <ChevronDown
                size={14}
                className={`sort-arrow-icon ${isSortMenuOpen ? 'rotated' : ''}`}
                aria-hidden="true"
              />
            </button>

            {isSortMenuOpen && (
              <div
                className="pro-sort-custom-menu"
                role="listbox"
                aria-label="Sort options"
              >
                {SORT_OPTIONS.map((opt) => {
                  const isSelected = sortBy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`pro-sort-menu-option ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        onSortByChange(opt.id);
                        setIsSortMenuOpen(false);
                      }}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <Check size={14} strokeWidth={2.6} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`pro-sort-icon-btn ${isFilterPanelOpen || hasActiveFilters ? 'is-active' : ''}`}
            onClick={() => setIsFilterPanelOpen((prev) => !prev)}
            title="Filter by category and priority"
            aria-label="Toggle filter options"
            aria-expanded={isFilterPanelOpen}
          >
            <SlidersHorizontal size={15} />
            {hasActiveFilters && <span className="pro-filter-active-dot" />}
          </button>
        </div>
      </div>

      {/* Expandable Category & Priority Filter Panel */}
      {isFilterPanelOpen && (
        <div className="pro-filter-expand-panel">
          {/* Category Filter Pills */}
          <div className="filter-panel-row">
            <span className="filter-panel-label">Category:</span>
            <div className="filter-panel-chips">
              <button
                type="button"
                className={`filter-chip ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                All
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span
                    className="chip-dot"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Priority Filter Pills */}
          <div className="filter-panel-row">
            <span className="filter-panel-label">Priority:</span>
            <div className="filter-panel-chips">
              <button
                type="button"
                className={`filter-chip ${selectedPriority === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedPriority('all')}
              >
                All
              </button>
              {PRIORITIES.map((pri) => (
                <button
                  key={pri.id}
                  type="button"
                  className={`filter-chip ${selectedPriority === pri.id ? 'active' : ''}`}
                  onClick={() => setSelectedPriority(pri.id)}
                >
                  <span
                    className="chip-dot"
                    style={{ backgroundColor: pri.color }}
                  />
                  <span>{pri.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Row: Apply Button and Reset */}
          <div className="filter-panel-actions-row">
            <button
              type="button"
              className="filter-apply-btn"
              onClick={handleApply}
              title="Apply filters to task list"
            >
              <Check size={14} strokeWidth={2.5} />
              <span>Apply Filters</span>
            </button>

            {(hasActiveFilters || selectedCategory !== 'all' || selectedPriority !== 'all') && (
              <button
                type="button"
                className="filter-clear-all-chip"
                onClick={handleReset}
                title="Reset filters to All"
              >
                <X size={13} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
