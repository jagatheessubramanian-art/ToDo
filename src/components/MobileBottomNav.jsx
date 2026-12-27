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
      <div className="mobile-notch-track" style={{ '--active-index': activeIndex }}>
        {/* Sliding concave notch + raised circular bubble */}
        <div className="mobile-notch-indicator" aria-hidden="true">
          <div className="mobile-notch-curve" />
          <div className="mobile-notch-circle" />
        </div>

        {/* 5 evenly spaced navigation buttons */}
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
                <IconComponent size={22} strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
