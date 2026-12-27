import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  PlusCircle,
  Calendar,
  Info,
  Heart,
  Check,
  ArrowRight,
  X,
  AlertTriangle,
  XCircle,
  Trash2,
} from 'lucide-react';

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    type: 'completed',
    title: 'Task Completed!',
    message: '"Review React component structure" has been completed.',
    time: '2m ago',
    unread: true,
  },
  {
    id: 'n-2',
    type: 'assigned',
    title: 'New Task Assigned',
    message: 'You have been assigned a new task: "Update UI design".',
    time: '10m ago',
    unread: true,
  },
  {
    id: 'n-3',
    type: 'deadline',
    title: 'Upcoming Deadline',
    message: '"30-minute evening walk & stretch" is due today.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'n-4',
    type: 'system',
    title: 'System Update',
    message: 'TaskFlow has been updated to v2.0.0.',
    time: '1 day ago',
    unread: false,
  },
  {
    id: 'n-5',
    type: 'appreciation',
    title: 'Thanks for being here!',
    message: "Keep going, you're doing great! 💜",
    time: '2 days ago',
    unread: false,
  },
];

export function NotificationBell({
  unreadCount = 3,
  isOpen,
  onToggle,
}) {
  return (
    <button
      type="button"
      className={`pro-bell-button ${isOpen ? 'is-active' : ''}`}
      onClick={onToggle}
      title="Notifications"
      aria-label={`Notifications, ${unreadCount} unread`}
    >
      <Bell size={18} className="bell-icon" />
      {unreadCount > 0 && (
        <span className="bell-badge-pill">{unreadCount}</span>
      )}
    </button>
  );
}

export function NotificationDropdown({
  isOpen,
  onClose,
  notifications = [],
  onMarkAllAsRead,
  onViewAll,
  onDelete,
}) {
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => n.unread).length;

  const getIcon = (type) => {
    switch (type) {
      case 'completed':
        return (
          <div className="notif-icon-circle green">
            <CheckCircle2 size={16} />
          </div>
        );
      case 'assigned':
        return (
          <div className="notif-icon-circle blue">
            <PlusCircle size={16} />
          </div>
        );
      case 'deadline':
        return (
          <div className="notif-icon-circle purple">
            <Calendar size={16} />
          </div>
        );
      case 'system':
        return (
          <div className="notif-icon-circle orange">
            <Info size={16} />
          </div>
        );
      case 'appreciation':
        return (
          <div className="notif-icon-circle pink">
            <Heart size={16} />
          </div>
        );
      default:
        return (
          <div className="notif-icon-circle blue">
            <Info size={16} />
          </div>
        );
    }
  };

  return (
    <div className="pro-notif-dropdown" role="dialog" aria-label="Notifications panel">
      {/* Header */}
      <div className="notif-dropdown-header">
        <div className="notif-header-title-row">
          <Bell size={17} className="notif-bell-icon" />
          <h3 className="notif-header-heading">Notifications</h3>
          {unreadCount > 0 && (
            <span className="notif-new-pill">{unreadCount} new</span>
          )}
        </div>
        <button
          type="button"
          className="notif-close-mini"
          onClick={onClose}
          aria-label="Close notifications"
        >
          <X size={15} />
        </button>
      </div>

      {/* List */}
      <div className="notif-dropdown-list">
        {notifications.length === 0 ? (
          <div className="notif-dropdown-empty">
            <p>No notifications</p>
          </div>
        ) : (
          notifications.slice(0, 4).map((item) => (
            <div key={item.id} className={`notif-dropdown-item ${item.unread ? 'unread' : ''}`}>
              {getIcon(item.type)}
              <div className="notif-item-text">
                <div className="notif-title-row">
                  <span className="notif-title">{item.title}</span>
                  <span className="notif-time">{item.time}</span>
                  {item.unread && <span className="notif-blue-dot" />}
                </div>
                <p className="notif-submessage">{item.message}</p>
              </div>
              {onDelete && (
                <button
                  type="button"
                  className="notif-item-delete-btn"
                  title="Delete notification"
                  aria-label={`Delete notification ${item.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer CTA */}
      <div className="notif-dropdown-footer">
        <button
          type="button"
          className="notif-view-all-btn"
          onClick={() => {
            onClose();
            if (onViewAll) onViewAll();
          }}
        >
          <span>View All Notifications</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function NotificationFullView({
  notifications = [],
  onMarkAllAsRead,
  onToggleRead,
  onDelete,
  onClearAll,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'read'

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return n.unread;
    if (filter === 'read') return !n.unread;
    return true;
  });

  const unreadCount = notifications.filter((n) => n.unread).length;
  const readCount = notifications.length - unreadCount;

  const getIcon = (type) => {
    switch (type) {
      case 'completed':
        return (
          <div className="full-notif-icon green">
            <Check size={20} strokeWidth={3} />
          </div>
        );
      case 'assigned':
        return (
          <div className="full-notif-icon blue">
            <PlusCircle size={20} />
          </div>
        );
      case 'deadline':
        return (
          <div className="full-notif-icon purple">
            <Calendar size={20} />
          </div>
        );
      case 'system':
        return (
          <div className="full-notif-icon orange">
            <Info size={20} />
          </div>
        );
      case 'appreciation':
        return (
          <div className="full-notif-icon pink">
            <Heart size={20} />
          </div>
        );
      default:
        return (
          <div className="full-notif-icon blue">
            <Info size={20} />
          </div>
        );
    }
  };

  return (
    <div className="pro-notif-full-view">
      {/* Header Banner */}
      <div className="notif-page-header">
        <div className="notif-page-left">
          <div className="notif-main-bell-badge">
            <Bell size={26} />
          </div>
          <div className="notif-page-titles">
            <h2 className="notif-page-title">Notifications</h2>
            <p className="notif-page-subtitle">
              Stay updated with your tasks and activity
            </p>
          </div>
        </div>

        {/* Action Pills */}
        <div className="notif-page-controls">
          <div className="notif-filter-pills">
            <button
              type="button"
              className={`notif-pill ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              className={`notif-pill ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
            <button
              type="button"
              className={`notif-pill ${filter === 'read' ? 'active' : ''}`}
              onClick={() => setFilter('read')}
            >
              Read ({readCount})
            </button>
          </div>

          <div className="notif-actions-group">
            {unreadCount > 0 && (
              <button
                type="button"
                className="notif-mark-all-btn"
                onClick={onMarkAllAsRead}
                title="Mark all notifications as read"
              >
                <Check size={16} />
                <span>Mark all as read</span>
              </button>
            )}

            {notifications.length > 0 && onClearAll && (
              <button
                type="button"
                className="notif-clear-all-btn"
                onClick={onClearAll}
                title="Clear all notifications"
                aria-label="Clear all notifications"
              >
                <Trash2 size={15} />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Notifications List Stack */}
      <div className="notif-full-list">
        {filtered.length === 0 ? (
          <div className="notif-empty-state">
            <Bell size={40} className="notif-empty-icon" />
            <h3 className="notif-empty-title">No notifications here</h3>
            <p className="notif-empty-text">
              {filter === 'unread'
                ? "You're all caught up! No unread notifications."
                : filter === 'read'
                ? 'No read notifications found.'
                : 'You have no notifications at the moment.'}
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`notif-full-row ${item.unread ? 'is-unread' : ''}`}
              onClick={() => onToggleRead && onToggleRead(item.id)}
            >
              {getIcon(item.type)}
              <div className="notif-full-info">
                <h4 className="notif-full-title">{item.title}</h4>
                <p className="notif-full-desc">{item.message}</p>
              </div>
              <div className="notif-full-meta">
                <span className="notif-full-time">{item.time}</span>
                {item.unread && <span className="notif-dot-glow" />}
                {onDelete && (
                  <button
                    type="button"
                    className="notif-delete-btn"
                    title="Delete notification"
                    aria-label={`Delete notification ${item.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
                <ArrowRight size={16} className="notif-arrow-icon" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
