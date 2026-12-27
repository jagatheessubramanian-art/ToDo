import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2, Clock, Plus } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants';
import { getLocalDateString } from '../utils';

export default function CalendarView({
  todos,
  onToggleComplete,
  onToggleStar,
  onEdit,
  onQuickAddForDate,
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(getLocalDateString(new Date()));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleJumpToToday = () => {
    const today = new Date();
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDateStr(getLocalDateString(today));
  };

  // Build calendar matrix
  const calendarDays = [];

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const prevMonthDate = new Date(year, month - 1, dayNum);
    calendarDays.push({
      dateStr: getLocalDateString(prevMonthDate),
      dayNum,
      isCurrentMonth: false,
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const currentMonthDate = new Date(year, month, i);
    calendarDays.push({
      dateStr: getLocalDateString(currentMonthDate),
      dayNum: i,
      isCurrentMonth: true,
    });
  }

  // Next month leading days to complete grid (42 days or 35 days)
  const remainingDays = 42 - calendarDays.length;
  for (let i = 1; i <= remainingDays; i++) {
    const nextMonthDate = new Date(year, month + 1, i);
    calendarDays.push({
      dateStr: getLocalDateString(nextMonthDate),
      dayNum: i,
      isCurrentMonth: false,
    });
  }

  const todayStr = getLocalDateString(new Date());

  // Tasks for selected date
  const selectedDateTasks = todos.filter((t) => t.dueDate === selectedDateStr);

  return (
    <div className="calendar-view-container">
      {/* Calendar Header Controls */}
      <div className="calendar-nav-bar">
        <div className="calendar-month-heading">
          <CalendarIcon size={20} className="calendar-heading-icon" />
          <h2 className="calendar-month-title">
            {monthNames[month]} {year}
          </h2>
        </div>

        <div className="calendar-nav-actions">
          <button
            type="button"
            className="calendar-btn-today"
            onClick={handleJumpToToday}
          >
            Today
          </button>
          <div className="calendar-arrows">
            <button
              type="button"
              className="calendar-nav-arrow"
              onClick={handlePrevMonth}
              title="Previous Month"
              aria-label="Previous Month"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="calendar-nav-arrow"
              onClick={handleNextMonth}
              title="Next Month"
              aria-label="Next Month"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="calendar-main-grid-layout">
        {/* The Monthly Grid */}
        <div className="calendar-grid-card">
          {/* Day of Week Headers */}
          <div className="calendar-weekdays-row">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="calendar-weekday-cell">
                <span className="weekday-full">{d}</span>
                <span className="weekday-short">{d[0]}</span>
              </div>
            ))}
          </div>

          {/* Month Days Grid */}
          <div className="calendar-days-matrix">
            {calendarDays.map((dayItem) => {
              const dayTasks = todos.filter((t) => t.dueDate === dayItem.dateStr);
              const isToday = dayItem.dateStr === todayStr;
              const isSelected = dayItem.dateStr === selectedDateStr;

              return (
                <div
                  key={dayItem.dateStr}
                  className={`calendar-day-cell ${
                    !dayItem.isCurrentMonth ? 'other-month' : ''
                  } ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedDateStr(dayItem.dateStr)}
                >
                  <div className="day-cell-top">
                    <span className="day-number">{dayItem.dayNum}</span>
                    {dayTasks.length > 0 && (
                      <span className="day-task-count-pill">{dayTasks.length}</span>
                    )}
                  </div>

                  <div className="day-cell-tasks-dots">
                    {/* Desktop & Laptop: Task Title Chips */}
                    <div className="cal-chips-desktop">
                      {dayTasks.slice(0, 2).map((task) => {
                        const category = CATEGORIES.find((c) => c.id === task.category);
                        return (
                          <div
                            key={task.id}
                            className={`calendar-task-chip ${task.completed ? 'completed' : ''}`}
                            title={task.title}
                          >
                            <span
                              className="cal-chip-dot"
                              style={{ backgroundColor: category?.color || '#6366f1' }}
                            />
                            <span className="cal-chip-text">{task.title}</span>
                          </div>
                        );
                      })}
                      {dayTasks.length > 2 && (
                        <span className="cal-more-chip">+{dayTasks.length - 2} more</span>
                      )}
                    </div>

                    {/* Mobile: Compact Status Dots */}
                    <div className="cal-dots-mobile">
                      {dayTasks.slice(0, 3).map((task) => {
                        const category = CATEGORIES.find((c) => c.id === task.category);
                        return (
                          <span
                            key={task.id}
                            className="cal-mobile-dot"
                            style={{ backgroundColor: category?.color || '#6366f1' }}
                            title={task.title}
                          />
                        );
                      })}
                      {dayTasks.length > 3 && (
                        <span className="cal-mobile-dot-more">+{dayTasks.length - 3}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail Drawer / Schedule Card */}
        <div className="calendar-date-sidebar-card">
          <div className="date-sidebar-header">
            <div>
              <h3 className="selected-date-title">
                {(() => {
                  const dateObj = selectedDateStr ? new Date(selectedDateStr + 'T00:00:00') : new Date();
                  return !isNaN(dateObj.getTime())
                    ? dateObj.toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Selected Date';
                })()}
              </h3>
              <span className="selected-date-subtitle">
                {selectedDateTasks.length} task{selectedDateTasks.length === 1 ? '' : 's'} scheduled
              </span>
            </div>

            <button
              type="button"
              className="quick-add-date-btn"
              onClick={() => onQuickAddForDate(selectedDateStr)}
              title="Add task for this date"
            >
              <Plus size={16} /> Add Task
            </button>
          </div>

          <div className="selected-date-tasks-list">
            {selectedDateTasks.length === 0 ? (
              <div className="date-empty-state">
                <Clock size={28} className="date-empty-icon" />
                <p>No tasks scheduled for this day.</p>
                <button
                  type="button"
                  className="btn-create-day-task"
                  onClick={() => onQuickAddForDate(selectedDateStr)}
                >
                  Schedule a Task
                </button>
              </div>
            ) : (
              selectedDateTasks.map((t) => {
                const category = CATEGORIES.find((c) => c.id === t.category);
                const priority = PRIORITIES.find((p) => p.id === t.priority);

                return (
                  <div
                    key={t.id}
                    className={`calendar-detail-task-item ${t.completed ? 'done' : ''}`}
                  >
                    <button
                      type="button"
                      className={`custom-checkbox ${t.completed ? 'checked' : ''}`}
                      onClick={() => onToggleComplete(t.id)}
                    >
                      {t.completed && <CheckCircle2 size={13} />}
                    </button>
                    <div className="detail-task-content" onClick={() => onEdit(t)}>
                      <span className="detail-task-title">{t.title}</span>
                      <div className="detail-task-badges">
                        <span
                          className="cat-badge"
                          style={{
                            color: category?.color,
                            backgroundColor: category?.darkBg || category?.bg,
                          }}
                        >
                          {category?.label}
                        </span>
                        <span className={`priority-badge ${priority?.badgeClass}`}>
                          {priority?.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
