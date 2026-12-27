import React from 'react';

export default function LoadingScreen({ isVisible }) {
  return (
    <div
      className={`app-loading-screen ${!isVisible ? 'is-hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading TaskFlow"
      aria-hidden={!isVisible}
    >
      {/* Subtle ambient glow behind the progress bar */}
      <div className="loading-ambient-glow" aria-hidden="true" />

      <div className="loading-content">
        <div className="loading-bar-track">
          <div className="loading-bar-fill" />
        </div>
        <p className="loading-label">Loading...</p>
      </div>
    </div>
  );
}
