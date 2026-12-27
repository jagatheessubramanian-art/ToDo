import React, { useState, useEffect } from 'react';
import { Upload, X, Check, AlertTriangle, Layers, Clock, CheckCircle2, FileText } from 'lucide-react';

export default function ImportModal({
  isOpen,
  onClose,
  importResult,
  fileName,
  onConfirmImport,
}) {
  const [strategy, setStrategy] = useState('merge'); // 'merge' | 'replace'

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !importResult) return null;

  const { valid, tasks, errors, warnings, summary } = importResult;

  const handleApply = () => {
    onConfirmImport({
      tasks,
      strategy,
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="modal-container import-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-dialog-title"
      >
        <div className="modal-header">
          <div className="modal-title-row">
            <Upload size={18} className="modal-header-icon" />
            <h2 id="import-dialog-title" className="modal-title">
              Import Tasks
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="import-modal-body">
          {/* File info banner */}
          <div className="import-file-chip">
            <FileText size={16} />
            <span className="import-file-name">{fileName || 'tasks.json'}</span>
          </div>

          {/* Error Message */}
          {!valid && (
            <div className="import-alert error">
              <AlertTriangle size={18} />
              <div>
                <strong>Unable to import:</strong>
                <ul>
                  {errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Valid Preview Summary */}
          {valid && (
            <>
              <div className="import-summary-grid">
                <div className="import-stat-box">
                  <span className="import-stat-number">{summary.validTasks}</span>
                  <span className="import-stat-label">Valid Tasks</span>
                </div>
                <div className="import-stat-box todo">
                  <span className="import-stat-number">{summary.todoCount}</span>
                  <span className="import-stat-label">To Do</span>
                </div>
                <div className="import-stat-box in_progress">
                  <span className="import-stat-number">{summary.inProgressCount}</span>
                  <span className="import-stat-label">In Progress</span>
                </div>
                <div className="import-stat-box completed">
                  <span className="import-stat-number">{summary.completedCount}</span>
                  <span className="import-stat-label">Completed</span>
                </div>
              </div>

              {warnings.length > 0 && (
                <div className="import-alert warning">
                  <AlertTriangle size={16} />
                  <div>
                    {warnings.map((w, idx) => (
                      <p key={idx}>{w}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Strategy Selection */}
              <div className="import-strategy-section">
                <label className="field-label" id="import-strategy-label">Import Strategy</label>
                <div className="import-strategy-options" role="radiogroup" aria-labelledby="import-strategy-label">
                  <label className={`import-strategy-card ${strategy === 'merge' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="import-strategy"
                      value="merge"
                      checked={strategy === 'merge'}
                      onChange={() => setStrategy('merge')}
                    />
                    <div className="strategy-card-content">
                      <strong>Merge with existing tasks</strong>
                      <span>Keep your current tasks and add imported tasks safely. Duplicate IDs are automatically resolved.</span>
                    </div>
                  </label>

                  <label className={`import-strategy-card ${strategy === 'replace' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="import-strategy"
                      value="replace"
                      checked={strategy === 'replace'}
                      onChange={() => setStrategy('replace')}
                    />
                    <div className="strategy-card-content">
                      <strong>Replace current workspace tasks</strong>
                      <span>Replaces all tasks in the active workspace with the imported tasks.</span>
                    </div>
                  </label>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          {valid && (
            <button
              type="button"
              className="btn-primary"
              onClick={handleApply}
              disabled={summary.validTasks === 0}
            >
              <Check size={16} /> Apply Import ({summary.validTasks})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
