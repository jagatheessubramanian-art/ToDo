import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  UserCheck,
  Plus,
  LogOut,
  ChevronRight,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function UserAccountModal({
  isOpen,
  onClose,
  activeProfile,
  onSelectProfile,
  profiles,
  onUpdateProfiles,
  onLogout,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newAvatar, setNewAvatar] = useState('💼');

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

  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newProfile = {
      id: Date.now().toString(36),
      name: newName.trim(),
      role: newRole.trim() || 'Workspace',
      avatar: newAvatar,
      color: '#6366f1',
    };

    const updated = [...profiles, newProfile];
    onUpdateProfiles(updated);
    onSelectProfile(newProfile);
    setIsCreating(false);
    setNewName('');
    setNewRole('');
  };

  const avatarOptions = ['🎯', '💼', '📚', '👤', '🚀', '🎨', '💻', '⭐', '🔥'];

  return (
    <div className="modal-backdrop pro-account-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-container pro-account-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
      >
        {/* Modal Header */}
        <div className="pro-account-header">
          <div className="account-header-left">
            <div className="account-icon-badge">
              <UserCheck size={20} />
            </div>
            <div className="account-header-titles">
              <h2 id="account-dialog-title" className="pro-account-title">
                Switch Account / Workspace
              </h2>
              <p className="pro-account-subtitle">
                Select a workspace or profile to manage distinct sets of tasks and priorities.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="pro-account-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="pro-account-body">
          {/* Workspace Profiles List */}
          <div className="pro-account-list">
            {profiles.map((prof) => {
              const isActive = prof.id === activeProfile?.id;

              return (
                <div
                  key={prof.id}
                  className={`pro-profile-card ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    onSelectProfile(prof);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProfile(prof);
                      onClose();
                    }
                  }}
                >
                  <div className="profile-avatar-circle" style={{ borderColor: prof.color || '#6366f1' }}>
                    <span className="profile-avatar-emoji">{prof.avatar || '🎯'}</span>
                  </div>

                  <div className="profile-info-group">
                    <span className="profile-title-text">{prof.name}</span>
                    <span className="profile-role-text">{prof.role || 'Workspace'}</span>
                  </div>

                  {isActive ? (
                    <div className="profile-active-indicator" title="Active Workspace">
                      <Check size={16} strokeWidth={2.8} />
                    </div>
                  ) : (
                    <ChevronRight size={16} className="profile-chevron-arrow" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Create New Workspace Section */}
          {!isCreating ? (
            <button
              type="button"
              className="pro-create-workspace-trigger"
              onClick={() => setIsCreating(true)}
            >
              <div className="create-icon-pill">
                <Plus size={16} strokeWidth={2.5} />
              </div>
              <span className="create-workspace-text">Create New Workspace</span>
            </button>
          ) : (
            <form onSubmit={handleCreateProfile} className="pro-new-workspace-form">
              <div className="new-workspace-form-header">
                <Sparkles size={16} className="new-workspace-sparkle" />
                <h4 className="new-workspace-form-title">Create Workspace</h4>
              </div>

              <div className="pro-edit-field">
                <label className="pro-edit-label" htmlFor="new-workspace-name">Workspace Name</label>
                <input
                  id="new-workspace-name"
                  type="text"
                  placeholder="e.g. Freelance Client Tasks"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="pro-edit-input"
                  autoFocus
                  required
                />
              </div>

              <div className="pro-edit-field">
                <label className="pro-edit-label" htmlFor="new-workspace-role">Role / Tagline</label>
                <input
                  id="new-workspace-role"
                  type="text"
                  placeholder="e.g. Design & Development"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="pro-edit-input"
                />
              </div>

              <div className="pro-edit-field">
                <label className="pro-edit-label">Icon / Emoji</label>
                <div className="pro-avatar-picker-row">
                  {avatarOptions.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className={`pro-avatar-pick-btn ${newAvatar === emoji ? 'active' : ''}`}
                      onClick={() => setNewAvatar(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pro-workspace-form-actions">
                <button
                  type="button"
                  className="pro-edit-cancel-btn"
                  onClick={() => setIsCreating(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pro-edit-save-btn"
                  disabled={!newName.trim()}
                >
                  <Check size={16} strokeWidth={2.5} />
                  <span>Create Workspace</span>
                </button>
              </div>
            </form>
          )}

          {/* Log Out of TaskFlow Option */}
          {onLogout && (
            <div className="pro-account-footer-logout">
              <button
                type="button"
                className="pro-account-logout-btn"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
              >
                <LogOut size={16} className="logout-action-icon" />
                <span>Log Out of TaskFlow</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
