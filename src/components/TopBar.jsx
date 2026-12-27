import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, CheckCircle2, Clock, BarChart3, ClipboardList, Menu } from 'lucide-react';
import { NotificationBell, NotificationDropdown } from './Notifications';

function getTimeBasedGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'Good Morning';
  } else if (hour >= 12 && hour < 17) {
    return 'Good Afternoon';
  } else if (hour >= 17 && hour < 22) {
    return 'Good Evening';
  } else {
    return 'Good Night';
  }
}

export default function TopBar({
  userName = 'Jack',
  activeProfile,
  searchQuery,
  onSearchChange,
  counts,
  onOpenAccountModal,
  onOpenMobileNav,
  notifications = [],
  isNotifOpen,
  onToggleNotif,
  onCloseNotif,
  onMarkAllNotifRead,
  onViewAllNotif,
  onDeleteNotif,
}) {
  const [greeting, setGreeting] = useState(getTimeBasedGreeting);

  useEffect(() => {
    // Update immediately and periodically (every 60s) to keep in sync with device clock
    const update = () => setGreeting(getTimeBasedGreeting());
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  const percentage = counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;
  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="pro-topbar-section">
      {/* Header Greeting & Search Row */}
      <div className="pro-greeting-row">
        <div className="greeting-left-group">
          {onOpenMobileNav && (
            <button
              type="button"
              className="pro-mobile-menu-btn"
              onClick={onOpenMobileNav}
              aria-label="Open navigation menu"
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          )}
          <div className="greeting-text-wrap">
            <h1 className="greeting-heading">
              {greeting}, {userName}! <span className="greeting-wave" role="img" aria-label="wave">👋</span>
            </h1>
            <p className="greeting-subheading">Stay productive and make it count today.</p>
          </div>
        </div>

        <div className="topbar-right-controls">
          {/* Glass Search Input */}
          <div className="pro-search-bar">
            <Search size={16} className="pro-search-icon" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pro-search-input"
              aria-label="Search tasks"
            />
          </div>

          {/* Notification Bell with Badge & Dropdown */}
          <div className="pro-notif-wrapper">
            <NotificationBell
              unreadCount={unreadNotifCount}
              isOpen={isNotifOpen}
              onToggle={onToggleNotif}
            />
            <NotificationDropdown
              isOpen={isNotifOpen}
              onClose={onCloseNotif}
              notifications={notifications}
              onMarkAllAsRead={onMarkAllNotifRead}
              onViewAll={onViewAllNotif}
              onDelete={onDeleteNotif}
            />
          </div>

          {/* User Profile Avatar with Online Status */}
          <button
            type="button"
            className="pro-user-profile-trigger"
            onClick={onOpenAccountModal}
            title="Switch user account or workspace"
            aria-label="User Profile Menu"
          >
            <div className="avatar-wrapper">
              <img
                src={
                  activeProfile?.userAvatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={userName}
                className="user-avatar-img"
              />
              <span className="online-indicator-dot" />
            </div>
            <ChevronDown size={14} className="user-profile-arrow" />
          </button>
        </div>
      </div>

      {/* Top Metric Cards Strip */}
      <div className="pro-metrics-grid">
        {/* Total Tasks Card */}
        <div className="pro-metric-card card-total">
          <div className="metric-icon-square icon-blue">
            <ClipboardList size={22} strokeWidth={2.3} />
          </div>
          <div className="metric-info-col">
            <span className="metric-val">{counts.total}</span>
            <span className="metric-lbl">Total Tasks</span>
          </div>
        </div>

        {/* Completed Card */}
        <div className="pro-metric-card card-completed">
          <div className="metric-icon-square icon-green">
            <CheckCircle2 size={22} strokeWidth={2.3} />
          </div>
          <div className="metric-info-col">
            <span className="metric-val">{counts.completed}</span>
            <span className="metric-lbl">Completed</span>
          </div>
        </div>

        {/* Pending Card */}
        <div className="pro-metric-card card-pending">
          <div className="metric-icon-square icon-orange">
            <Clock size={22} strokeWidth={2.3} />
          </div>
          <div className="metric-info-col">
            <span className="metric-val">{counts.active}</span>
            <span className="metric-lbl">Pending</span>
          </div>
        </div>

        {/* Progress Card */}
        <div className="pro-metric-card card-progress">
          <div className="metric-icon-square icon-purple">
            <BarChart3 size={22} strokeWidth={2.3} />
          </div>
          <div className="metric-info-col">
            <span className="metric-val">{percentage}%</span>
            <span className="metric-lbl">Progress</span>
          </div>
        </div>
      </div>
    </div>
  );
}
