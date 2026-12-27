import React, { useEffect } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X, RotateCcw } from 'lucide-react';

export default function Toast({ toast, onDismiss, onUndo }) {
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      onDismiss();
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const type = toast.type || (toast.undoAction ? 'warning' : 'success');

  const getToastIcon = () => {
    switch (type) {
      case 'success':
        return (
          <div className="pro-toast-icon-box success">
            <CheckCircle2 size={18} strokeWidth={2.6} />
          </div>
        );
      case 'info':
        return (
          <div className="pro-toast-icon-box info">
            <Info size={18} strokeWidth={2.6} />
          </div>
        );
      case 'warning':
        return (
          <div className="pro-toast-icon-box warning">
            <AlertTriangle size={18} strokeWidth={2.6} />
          </div>
        );
      case 'error':
        return (
          <div className="pro-toast-icon-box error">
            <XCircle size={18} strokeWidth={2.6} />
          </div>
        );
      default:
        return (
          <div className="pro-toast-icon-box success">
            <CheckCircle2 size={18} strokeWidth={2.6} />
          </div>
        );
    }
  };

  const getToastHeading = () => {
    if (toast.title) return toast.title;
    switch (type) {
      case 'success':
        return 'Task Completed!';
      case 'info':
        return 'Information';
      case 'warning':
        return 'Warning';
      case 'error':
        return 'Error';
      default:
        return 'Notification';
    }
  };

  return (
    <div className="pro-toast-container" role="alert">
      <div className={`pro-toast-card ${type}`}>
        {getToastIcon()}
        <div className="pro-toast-text-col">
          <h4 className="pro-toast-title">{getToastHeading()}</h4>
          <p className="pro-toast-desc">{toast.message}</p>
        </div>
        <div className="pro-toast-actions">
          {toast.undoAction && onUndo && (
            <button
              type="button"
              className="pro-toast-undo-btn"
              onClick={onUndo}
            >
              <RotateCcw size={12} strokeWidth={2.6} aria-hidden="true" />
              <span>Undo</span>
            </button>
          )}
          <button
            type="button"
            className="pro-toast-close-btn"
            onClick={onDismiss}
            aria-label="Dismiss toast"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
