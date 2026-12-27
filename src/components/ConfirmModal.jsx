import React, { useEffect } from 'react';
import { AlertTriangle, Trash2, LogOut, Check, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  isDestructive = true,
  type = 'warning',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onCancel) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const isLogout = type === 'logout' || confirmLabel.toLowerCase().includes('log out');

  return (
    <div className="modal-backdrop pro-confirm-backdrop" onClick={onCancel} role="presentation">
      <div
        className="modal-container pro-confirm-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        {/* Close Button top-right */}
        <button
          type="button"
          className="pro-confirm-close-btn"
          onClick={onCancel}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        {/* Warning or Logout Icon Badge */}
        <div className={`pro-confirm-icon-wrap ${isLogout ? 'logout' : isDestructive ? 'delete' : 'info'}`}>
          {isLogout ? (
            <LogOut size={22} className="pro-confirm-triangle-icon" />
          ) : isDestructive ? (
            <AlertTriangle size={24} className="pro-confirm-triangle-icon" />
          ) : (
            <Check size={22} />
          )}
        </div>

        {/* Title & Message */}
        <div className="pro-confirm-content">
          <h3 id="confirm-dialog-title" className="pro-confirm-title">
            {title}
          </h3>
          <p className="pro-confirm-message">{message}</p>
        </div>

        {/* Action Buttons: Cancel & Confirm */}
        <div className="pro-confirm-actions">
          <button
            type="button"
            className="pro-confirm-cancel-btn"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`pro-confirm-action-btn ${isLogout ? 'logout-btn' : isDestructive ? 'destructive' : ''}`}
            onClick={onConfirm}
            aria-label={confirmLabel}
          >
            {isLogout ? (
              <LogOut size={16} />
            ) : isDestructive ? (
              <Trash2 size={16} />
            ) : (
              <Check size={16} />
            )}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

