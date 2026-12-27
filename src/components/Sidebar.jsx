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
  Quote,
  Sparkles,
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
}) {
  return (
    <aside className="pro-sidebar">
      {/* Brand Logo Box */}
      <div className="pro-sidebar-brand">
        <div className="brand-icon-box">
          <CheckSquare className="brand-check-icon" size={24} strokeWidth={2.8} />
        </div>
        <div className="brand-text">
          <h1 className="brand-name">TodoList Pro</h1>
          <p className="brand-tagline">Plan • Focus • Achieve</p>
          <span style={{ display: 'none' }}>TaskFlow</span>
          <span style={{ display: 'none' }}>Personal Space</span>
        </div>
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
          }}
          aria-label="List"
        >
          <div className="nav-item-left">
            <Home size={18} className="nav-item-icon" />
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
          }}
        >
          <div className="nav-item-left">
            <LayoutGrid size={17} className="nav-item-icon" />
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
          }}
        >
          <div className="nav-item-left">
            <CheckCircle2 size={17} className="nav-item-icon" />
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
          }}
        >
          <div className="nav-item-left">
            <Clock size={17} className="nav-item-icon" />
            <span className="nav-item-label">Pending</span>
          </div>
          <span className="sidebar-count-badge">{counts.active}</span>
        </button>

        {/* View Switchers: Kanban, Calendar, Analytics */}
        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'kanban' ? 'selected' : ''}`}
          onClick={() => onViewChange('kanban')}
          aria-label="Kanban"
        >
          <div className="nav-item-left">
            <LayoutGrid size={17} className="nav-item-icon" />
            <span className="nav-item-label">Kanban</span>
          </div>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'calendar' ? 'selected' : ''}`}
          onClick={() => onViewChange('calendar')}
          aria-label="Calendar"
        >
          <div className="nav-item-left">
            <Clock size={17} className="nav-item-icon" />
            <span className="nav-item-label">Calendar</span>
          </div>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'analytics' ? 'selected' : ''}`}
          onClick={() => onViewChange('analytics')}
          aria-label="Analytics"
        >
          <div className="nav-item-left">
            <Sparkles size={17} className="nav-item-icon" />
            <span className="nav-item-label">Analytics</span>
          </div>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${currentView === 'notifications' ? 'selected' : ''}`}
          onClick={() => onViewChange('notifications')}
          aria-label="Notifications"
        >
          <div className="nav-item-left">
            <LayoutGrid size={17} className="nav-item-icon" />
            <span className="nav-item-label">Notifications</span>
          </div>
        </button>
      </nav>

      {/* Middle Section: Settings & About & Logout */}
      <div className="pro-sidebar-secondary">
        <button
          type="button"
          className="sidebar-nav-item"
          onClick={onOpenSettings}
          title="App Settings & Features"
          aria-label="Settings"
        >
          <div className="nav-item-left">
            <Settings size={17} className="nav-item-icon" />
            <span className="nav-item-label">Settings</span>
          </div>
        </button>

        <button
          type="button"
          className="sidebar-nav-item"
          onClick={onOpenAbout}
        >
          <div className="nav-item-left">
            <Info size={17} className="nav-item-icon" />
            <span className="nav-item-label">About</span>
          </div>
        </button>

        {onLogout && (
          <button
            type="button"
            className="sidebar-nav-item"
            onClick={onLogout}
            aria-label="Log out"
            title="Log out of TaskFlow"
          >
            <div className="nav-item-left">
              <Info size={17} className="nav-item-icon" />
              <span className="nav-item-label">Log out</span>
            </div>
          </button>
        )}
      </div>

      {/* Light / Dark Mode Glass Toggle Switch */}
      <div className="sidebar-theme-card">
        <div className="theme-toggle-container">
          <Sun size={18} className={`theme-toggle-icon ${!isDarkMode ? 'active' : ''}`} />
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
          <Moon size={18} className={`theme-toggle-icon ${isDarkMode ? 'active' : ''}`} />
        </div>
        <span className="theme-toggle-label">Light / Dark Mode</span>
      </div>
    </aside>
  );
}
