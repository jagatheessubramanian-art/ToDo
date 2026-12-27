import React from 'react';
import {
  CheckSquare,
  Home,
  LayoutGrid,
  CheckCircle2,
  Clock,
  Settings,
  Info,
  Sun,
  Moon,
  Sparkles,
  Columns3,
  CalendarDays,
  Bell,
  LogOut,
  X,
} from 'lucide-react';

export default function Sidebar({
  currentView,
  onViewChange,
  statusFilter,
  onStatusFilterChange,
  counts,
  isDarkMode,
  onToggleTheme,
  onOpenSettings,
  onOpenAbout,
  onLogout,
  isMobileOpen = false,
  onCloseMobile,
}) {
  const closeDrawer = () => {
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside className={`pro-sidebar ${isMobileOpen ? 'is-mobile-open' : ''}`} aria-label="Primary sidebar">
      {/* Brand Logo Box */}
      <div className="pro-sidebar-brand">
        <div className="brand-icon-box" aria-hidden="true">
          <CheckSquare className="brand-check-icon" size={24} strokeWidth={2.8} />
        </div>
        <div className="brand-text">
          <span className="brand-name">TodoList Pro</span>
          <p className="brand-tagline">Plan • Focus • Achieve</p>
          <span style={{ display: 'none' }}>TaskFlow</span>
          <span style={{ display: 'none' }}>Personal Space</span>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            className="sidebar-mobile-close-btn"
            onClick={closeDrawer}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Main Navigation List */}
      <nav className="pro-sidebar-nav" aria-label="Sidebar Navigation">
        {/* Home Button (Active Pill) */}
        <button
          type="button"
          className={`sidebar-nav-item home-pill ${currentView === 'list' && statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => {
            onViewChange('list');
            onStatusFilterChange('all');
            closeDrawer();
          }}
          aria-label="List"
        >
          <div className="nav-item-left">
            <Home size={18} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Home</span>
          </div>
        </button>

        {/* All Tasks */}
        <button
          type="button"
          className={`sidebar-nav-item ${statusFilter === 'all' && currentView === 'list' ? 'selected' : ''}`}
          onClick={() => {
            onViewChange('list');
            onStatusFilterChange('all');
            closeDrawer();
          }}
        >
          <div className="nav-item-left">
            <LayoutGrid size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">All Tasks</span>
          </div>
          <span className="sidebar-count-badge">{counts.total}</span>
        </button>

        {/* Completed */}
        <button
          type="button"
          className={`sidebar-nav-item ${statusFilter === 'completed' ? 'selected' : ''}`}
          onClick={() => {
            onViewChange('list');
            onStatusFilterChange('completed');
            closeDrawer();
          }}
        >
          <div className="nav-item-left">
            <CheckCircle2 size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Completed</span>
          </div>
          <span className="sidebar-count-badge">{counts.completed}</span>
        </button>

        {/* Pending */}
        <button
          type="button"
          className={`sidebar-nav-item ${statusFilter === 'active' ? 'selected' : ''}`}
          onClick={() => {
            onViewChange('list');
            onStatusFilterChange('active');
            closeDrawer();
          }}
        >
          <div className="nav-item-left">
            <Clock size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Pending</span>
          </div>
          <span className="sidebar-count-badge">{counts.active}</span>
        </button>

        {/* View Switchers: Kanban, Calendar, Analytics */}
        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'kanban' ? 'selected' : ''}`}
          onClick={() => {
            onViewChange('kanban');
            closeDrawer();
          }}
          aria-label="Kanban"
        >
          <div className="nav-item-left">
            <Columns3 size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Kanban</span>
          </div>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'calendar' ? 'selected' : ''}`}
          onClick={() => {
            onViewChange('calendar');
            closeDrawer();
          }}
          aria-label="Calendar"
        >
          <div className="nav-item-left">
            <CalendarDays size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Calendar</span>
          </div>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'analytics' ? 'selected' : ''}`}
          onClick={() => {
            onViewChange('analytics');
            closeDrawer();
          }}
          aria-label="Analytics"
        >
          <div className="nav-item-left">
            <Sparkles size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Analytics</span>
          </div>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'notifications' ? 'selected' : ''}`}
          onClick={() => {
            onViewChange('notifications');
            closeDrawer();
          }}
          aria-label="Notifications"
        >
          <div className="nav-item-left">
            <Bell size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Notifications</span>
          </div>
        </button>
      </nav>

      {/* Middle Section: Settings & About & Logout */}
      <div className="pro-sidebar-secondary">
        <button
          type="button"
          className="sidebar-nav-item"
          onClick={() => {
            onOpenSettings();
            closeDrawer();
          }}
          title="App Settings & Features"
          aria-label="Settings"
        >
          <div className="nav-item-left">
            <Settings size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">Settings</span>
          </div>
        </button>

        <button
          type="button"
          className="sidebar-nav-item"
          onClick={() => {
            onOpenAbout();
            closeDrawer();
          }}
        >
          <div className="nav-item-left">
            <Info size={17} className="nav-item-icon" aria-hidden="true" />
            <span className="nav-item-label">About</span>
          </div>
        </button>

        {onLogout && (
          <button
            type="button"
            className="sidebar-nav-item"
            onClick={() => {
              closeDrawer();
              onLogout();
            }}
            aria-label="Log out"
            title="Log out of TaskFlow"
          >
            <div className="nav-item-left">
              <LogOut size={17} className="nav-item-icon" aria-hidden="true" />
              <span className="nav-item-label">Log out</span>
            </div>
          </button>
        )}
      </div>

      {/* Light / Dark Mode Glass Toggle Switch */}
      <div className="sidebar-theme-card">
        <div className="theme-toggle-container">
          <Sun size={18} className={`theme-toggle-icon ${!isDarkMode ? 'active' : ''}`} aria-hidden="true" />
          <button
            type="button"
            className={`theme-toggle-switch ${isDarkMode ? 'dark-mode' : 'light-mode'}`}
            onClick={onToggleTheme}
            aria-label="Toggle light/dark mode"
            role="switch"
            aria-checked={isDarkMode}
          >
            <span className="toggle-thumb" />
          </button>
          <Moon size={18} className={`theme-toggle-icon ${isDarkMode ? 'active' : ''}`} aria-hidden="true" />
        </div>
        <span className="theme-toggle-label">Light / Dark Mode</span>
      </div>
    </aside>
  );
}
