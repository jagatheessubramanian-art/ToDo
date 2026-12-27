import React, { useState } from 'react';
import { Bell, AlertCircle, Clock, ChevronRight, X } from 'lucide-react';
import { getLocalDateString } from '../utils';

export default function RemindersBanner({ todos, onViewToday, onViewOverdue }) {
  const [isDismissed, setIsDismissed] = useState(false);

  const todayStr = getLocalDateString(new Date());

  const overdueTasks = todos.filter((t) => !t.completed && t.dueDate && t.dueDate < todayStr);
  const dueTodayTasks = todos.filter((t) => !t.completed && t.dueDate === todayStr);

  if (isDismissed || (overdueTasks.length === 0 && dueTodayTasks.length === 0)) {
    return null;
  }

  const isOverdueAlert = overdueTasks.length > 0;

  return (
    <div className={`reminders-banner-alert ${isOverdueAlert ? 'is-overdue' : 'is-today'}`}>
      <div className="banner-left-group">
        <div className="banner-icon-ring">
          {isOverdueAlert ? (
            <AlertCircle size={17} className="bell-pulse" />
          ) : (
            <Bell size={17} className="bell-pulse" />
          )}
        </div>
        <div className="banner-text-info">
          <span className="banner-title">
            {isOverdueAlert
              ? `Attention Needed: ${overdueTasks.length} overdue task${overdueTasks.length === 1 ? '' : 's'}`
              : `Reminder: ${dueTodayTasks.length} task${dueTodayTasks.length === 1 ? '' : 's'} scheduled for today`}
          </span>
          <span className="banner-subtext">
            {isOverdueAlert
              ? `You have tasks past their due date. Click to review.`
              : `Keep your momentum going and check them off!`}
          </span>
        </div>
      </div>

      <div className="banner-actions-group">
        <button
          type="button"
          className="banner-action-btn"
          onClick={isOverdueAlert ? onViewOverdue : onViewToday}
        >
          <span>View Tasks</span>
          <ChevronRight size={14} />
        </button>
        <button
          type="button"
          className="banner-close-btn"
          onClick={() => setIsDismissed(true)}
          title="Dismiss reminder"
          aria-label="Dismiss reminder"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
