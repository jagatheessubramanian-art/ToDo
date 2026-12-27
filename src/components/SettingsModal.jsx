import React, { useState, useEffect } from 'react';
import {
  X,
  Settings as SettingsIcon,
  Sliders,
  Bell,
  Palette,
  ShieldCheck,
  Download,
  Upload,
  Database,
  Check,
  Sparkles,
  Info,
} from 'lucide-react';

export default function SettingsModal({
  isOpen,
  onClose,
  isDarkMode,
  onToggleTheme,
  onExport,
  onImport,
}) {
  const [activeTab, setActiveTab] = useState('features');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [compactMode, setCompactMode] = useState(false);
  const [confettiEnabled, setConfettiEnabled] = useState(true);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const featuresList = [
    {
      id: 'kanban',
      title: 'Kanban Board View',
      badge: 'Interactive',
      desc: 'Drag & drop or move tasks across To Do, In Progress, and Completed columns.',
      icon: '📋',
      status: 'Active',
    },
    {
      id: 'calendar',
      title: 'Interactive Calendar View',
      badge: 'Time-Management',
      desc: 'Full monthly matrix with date navigation, scheduling, and quick task creation.',
      icon: '📅',
      status: 'Active',
    },
    {
      id: 'analytics',
      title: 'Analytics & Productivity Score',
      badge: 'Insights',
      desc: '7-day velocity charts, category progress meters, workload distributions & streak tracker.',
      icon: '📊',
      status: 'Active',
    },
    {
      id: 'notifications',
      title: 'Real-time Notifications Hub',
      badge: 'Alerts',
      desc: 'Live dropdown and full notifications page with unread badges and filter tabs.',
      icon: '🔔',
      status: 'Active',
    },
    {
      id: 'theming',
      title: 'Dual Theme (Light & Dark)',
      badge: 'Appearance',
      desc: 'One-click switch between deep glassmorphic dark mode and clean pastel light mode.',
      icon: '🎨',
      status: 'Active',
    },
    {
      id: 'offline',
      title: 'Offline LocalStorage Sync',
      badge: 'Storage',
      desc: 'Zero-latency offline data persistence with automatic backup and error recovery.',
      icon: '💾',
      status: 'Active',
    },
    {
      id: 'multiprofile',
      title: 'Multi-Workspace Profiles',
      badge: 'Workspaces',
      desc: 'Isolated task environments for Personal Space, Work & Projects, and Coursework.',
      icon: '💼',
      status: 'Active',
    },
  ];

  return (
    <div className="modal-backdrop pro-settings-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-container pro-settings-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
      >
        {/* Header */}
        <div className="pro-settings-header">
          <div className="settings-header-left">
            <div className="settings-icon-badge">
              <SettingsIcon size={20} />
            </div>
            <div className="settings-header-titles">
              <h2 id="settings-dialog-title" className="pro-settings-title">
                Settings & Features
              </h2>
              <p className="pro-settings-subtitle">
                Explore arriving features, customize app preferences, and manage your data.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="pro-settings-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="settings-tab-nav" role="tablist" aria-label="Settings sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'features'}
            className={`settings-tab-btn ${activeTab === 'features' ? 'active' : ''}`}
            onClick={() => setActiveTab('features')}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>Features Overview</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'preferences'}
            className={`settings-tab-btn ${activeTab === 'preferences' ? 'active' : ''}`}
            onClick={() => setActiveTab('preferences')}
          >
            <Sliders size={16} aria-hidden="true" />
            <span>Preferences</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'data'}
            className={`settings-tab-btn ${activeTab === 'data' ? 'active' : ''}`}
            onClick={() => setActiveTab('data')}
          >
            <Database size={16} aria-hidden="true" />
            <span>Data & Backup</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="pro-settings-body">
          {activeTab === 'features' && (
            <div className="settings-features-list">
              <div className="features-section-intro">
                <span className="features-intro-tag">TodoList Pro v2.0</span>
                <p className="features-intro-text">
                  Here is the complete list of features and enhancements available in this release:
                </p>
              </div>

              {featuresList.map((feature) => (
                <div key={feature.id} className="feature-showcase-card">
                  <div className="feature-card-icon">{feature.icon}</div>
                  <div className="feature-card-content">
                    <div className="feature-card-head">
                      <h4 className="feature-title-name">{feature.title}</h4>
                      <span className="feature-card-badge">{feature.badge}</span>
                      <span className="feature-status-pill">{feature.status}</span>
                    </div>
                    <p className="feature-desc-text">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="settings-preferences-list">
              <div className="pref-row-item">
                <div className="pref-row-info">
                  <span className="pref-title">Theme Mode</span>
                  <span className="pref-subtitle">Toggle between dark mode and clean light mode</span>
                </div>
                <button
                  type="button"
                  className={`pref-toggle-btn ${isDarkMode ? 'active' : ''}`}
                  onClick={onToggleTheme}
                >
                  {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                </button>
              </div>

              <div className="pref-row-item">
                <div className="pref-row-info">
                  <span className="pref-title">Completion Sounds</span>
                  <span className="pref-subtitle">Play audio feedback when tasks are completed</span>
                </div>
                <button
                  type="button"
                  className={`pref-toggle-btn ${soundEnabled ? 'active' : ''}`}
                  onClick={() => setSoundEnabled((prev) => !prev)}
                >
                  {soundEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div className="pref-row-item">
                <div className="pref-row-info">
                  <span className="pref-title">Confetti Celebration</span>
                  <span className="pref-subtitle">Burst confetti when completing major milestones</span>
                </div>
                <button
                  type="button"
                  className={`pref-toggle-btn ${confettiEnabled ? 'active' : ''}`}
                  onClick={() => setConfettiEnabled((prev) => !prev)}
                >
                  {confettiEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div className="pref-row-item">
                <div className="pref-row-info">
                  <span className="pref-title">Auto-Save & Storage Recovery</span>
                  <span className="pref-subtitle">Safely persist tasks to local browser storage</span>
                </div>
                <button
                  type="button"
                  className={`pref-toggle-btn ${autoSaveEnabled ? 'active' : ''}`}
                  onClick={() => setAutoSaveEnabled((prev) => !prev)}
                >
                  {autoSaveEnabled ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="settings-data-section">
              <div className="data-action-card">
                <div className="data-card-info">
                  <div className="data-card-icon">
                    <Download size={20} />
                  </div>
                  <div>
                    <h4 className="data-card-title">Export Workspace Tasks</h4>
                    <p className="data-card-desc">
                      Download your active workspace tasks and subtasks as a formatted JSON file.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="data-action-btn export"
                  onClick={() => {
                    if (onExport) onExport();
                  }}
                >
                  <Download size={15} />
                  <span>Export JSON</span>
                </button>
              </div>

              <div className="data-action-card">
                <div className="data-card-info">
                  <div className="data-card-icon upload">
                    <Upload size={20} />
                  </div>
                  <div>
                    <h4 className="data-card-title">Import Tasks</h4>
                    <p className="data-card-desc">
                      Restore or merge tasks from an existing backup JSON file.
                    </p>
                  </div>
                </div>
                <label className="data-action-btn import">
                  <Upload size={15} />
                  <span>Upload File</span>
                  <input
                    type="file"
                    accept=".json"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && onImport) {
                        onImport(file);
                        onClose();
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
