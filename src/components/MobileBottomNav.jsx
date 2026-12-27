import React from 'react';
import { Home, Columns3, CalendarDays, BarChart3, Menu } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'list', label: 'Tasks', Icon: Home },
  { id: 'kanban', label: 'Kanban', Icon: Columns3 },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
  { id: 'menu', label: 'Menu', Icon: Menu },
];

export default function MobileBottomNav({
  currentView,
  isDrawerOpen,
  onSelectView,
  onToggleMenu,
}) {
  const activeIndex = isDrawerOpen
    ? 4
    : Math.max(
        0,
        NAV_ITEMS.findIndex((item) => item.id === currentView)
      );

  const handleClick = (item) => {
    if (item.id === 'menu') {
      if (onToggleMenu) onToggleMenu();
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
            <div className="mobile-notch-wing" />
            <svg
              className="mobile-notch-svg"
              width="86"
              height="64"
              viewBox="0 0 86 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0C10 0 13 1 17 10C22 22 30 32 43 32C56 32 64 22 69 10C73 1 76 0 86 0V64H0V0Z"
                fill="currentColor"
              />
            </svg>
            <div className="mobile-notch-wing" />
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
                aria-expanded={item.id === 'menu' ? isDrawerOpen : undefined}
              >
                <span className="mobile-notch-icon-wrap">
                  <IconComponent
                    size={21}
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
