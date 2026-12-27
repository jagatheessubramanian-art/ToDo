import React from 'react';

export default function SkeletonLoader({ isVisible }) {
  return (
    <div
      className={`app-skeleton-overlay ${!isVisible ? 'is-hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading your workspace"
      aria-hidden={!isVisible}
    >
      <div className="skeleton-ambient-glow" aria-hidden="true" />

      <div className="skeleton-card-group" aria-hidden="true">
        {/* Top Row: Circle Avatar + 2 pill lines */}
        <div className="skeleton-header-row">
          <div className="skeleton-block skeleton-avatar" />
          <div className="skeleton-header-lines">
            <div className="skeleton-block skeleton-line w-85" />
            <div className="skeleton-block skeleton-line w-60" />
          </div>
        </div>

        {/* Middle Hero Block */}
        <div className="skeleton-block skeleton-hero-rect" />

        {/* Bottom 3 Pill Lines */}
        <div className="skeleton-footer-lines">
          <div className="skeleton-block skeleton-line w-100" />
          <div className="skeleton-block skeleton-line w-100" />
          <div className="skeleton-block skeleton-line w-65" />
        </div>
      </div>
    </div>
  );
}
