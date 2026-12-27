import React from 'react';
import { Home, Columns3, CalendarDays, BarChart3, User } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'list', label: 'Tasks', Icon: Home },
  { id: 'kanban', label: 'Kanban', Icon: Columns3 },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
  { id: 'account', label: 'Account', Icon: User },
];

export default function MobileBottomNav({
  currentView,
  isDrawerOpen,
  onSelectView,
  onOpenAccount,
}) {
  const activeIndex = isDrawerOpen
    ? 4
    : Math.max(
        0,
        NAV_ITEMS.findIndex((item) => item.id === currentView)
      );

  const handleClick = (item) => {
    if (item.id === 'account') {
      if (onOpenAccount) onOpenAccount();
      return;
    }
    onSelectView(item.id);
  };

  return (
    <nav className="mobile-notch-nav" aria-label="Mobile Navigation">
      <div className="mobile-notch-shell" style={{ '--active-index': activeIndex }}>
        {/* True transparent concave notch background (60fps GPU-sliding SVG + solid wings) */}
        <div className="mobile-notch-bg" aria-hidden="true">
          <div className="mobile-notch-bg-mover">
            <div className="mobile-notch-wing mobile-notch-wing-left" />
            <svg
              className="mobile-notch-svg"
              width="104"
              height="66"
              viewBox="0 0 104 66"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0C14 0 17 0 22 10C28 24 37 36 52 36C67 36 76 24 82 10C87 0 90 0 104 0V66H0V0Z"
                fill="currentColor"
              />
            </svg>
            <div className="mobile-notch-wing mobile-notch-wing-right" />
          </div>
        </div>

        {/* Sliding raised circular bubble */}
        <div className="mobile-notch-circle-mover" aria-hidden="true">
          <div className="mobile-notch-circle" />
        </div>

        {/* 5 evenly spaced navigation buttons */}
        <div className="mobile-notch-buttons">
          {NAV_ITEMS.map((item, index) => {
            const isActive = index === activeIndex;
            const IconComponent = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`mobile-notch-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleClick(item)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="mobile-notch-icon-wrap">
                  <IconComponent
                    size={22}
                    strokeWidth={isActive ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Solid safe-area extension for notched phones */}
      <div className="mobile-notch-safe-area" aria-hidden="true" />
    </nav>
  );
}
