import React from 'react';

function TasksIcon3D() {
  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="t3d-board" x1="6" y1="4" x2="30" y2="33" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818cf8" />
          <stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="t3d-paper" x1="10" y1="8" x2="26" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e0e7ff" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="24" height="26" rx="7" fill="url(#t3d-board)" />
      <rect x="9" y="9" width="18" height="20" rx="4.5" fill="url(#t3d-paper)" />
      <rect x="13" y="3.5" width="10" height="5" rx="2.5" fill="#c4b5fd" />
      <path d="M13 17.2L15.4 19.6L20 14.8" stroke="#6366f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="21.5" y="16" width="3" height="2.4" rx="1.2" fill="#a5b4fc" />
      <rect x="13" y="23" width="10" height="2.4" rx="1.2" fill="#a5b4fc" />
    </svg>
  );
}

function KanbanIcon3D() {
  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="k3d-bg" x1="4" y1="5" x2="32" y2="31" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect x="4" y="6" width="28" height="24" rx="7" fill="url(#k3d-bg)" />
      <rect x="7.5" y="10" width="6" height="16" rx="2.5" fill="#ffffff" />
      <rect x="15" y="10" width="6" height="11" rx="2.5" fill="#e0f2fe" />
      <rect x="22.5" y="10" width="6" height="14" rx="2.5" fill="#bae6fd" />
    </svg>
  );
}

function CalendarIcon3D() {
  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="c3d-top" x1="5" y1="6" x2="31" y2="15" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb7185" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>
        <linearGradient id="c3d-body" x1="5" y1="13" x2="31" y2="31" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff1f2" />
          <stop offset="1" stopColor="#ffe4e6" />
        </linearGradient>
      </defs>
      <rect x="5" y="8" width="26" height="23" rx="6.5" fill="url(#c3d-body)" />
      <path d="M5 14.5C5 10.9101 7.91015 8 11.5 8H24.5C28.0899 8 31 10.9101 31 14.5V16H5V14.5Z" fill="url(#c3d-top)" />
      <rect x="11" y="4.5" width="3.5" height="6" rx="1.75" fill="#fecdd3" />
      <rect x="21.5" y="4.5" width="3.5" height="6" rx="1.75" fill="#fecdd3" />
      <circle cx="12.5" cy="21" r="2.1" fill="#fb7185" />
      <circle cx="18" cy="21" r="2.1" fill="#f43f5e" />
      <circle cx="23.5" cy="21" r="2.1" fill="#fda4af" />
      <circle cx="12.5" cy="26.5" r="2.1" fill="#fda4af" />
      <circle cx="18" cy="26.5" r="2.1" fill="#fb7185" />
    </svg>
  );
}

function AnalyticsIcon3D() {
  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="a3d-bar1" x1="6" y1="18" x2="12" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34d399" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="a3d-bar2" x1="15" y1="12" x2="21" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
        <linearGradient id="a3d-bar3" x1="24" y1="6" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect x="6" y="18" width="6.5" height="12" rx="3.25" fill="url(#a3d-bar1)" />
      <rect x="14.75" y="12" width="6.5" height="18" rx="3.25" fill="url(#a3d-bar2)" />
      <rect x="23.5" y="6" width="6.5" height="24" rx="3.25" fill="url(#a3d-bar3)" />
    </svg>
  );
}

function MenuIcon3D() {
  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="m3d-1" x1="6" y1="6" x2="17" y2="17" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c084fc" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="m3d-2" x1="19" y1="6" x2="30" y2="17" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f472b6" />
          <stop offset="1" stopColor="#db2777" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="10.5" height="10.5" rx="3.5" fill="url(#m3d-1)" />
      <rect x="19.5" y="6" width="10.5" height="10.5" rx="3.5" fill="url(#m3d-2)" />
      <rect x="6" y="19.5" width="10.5" height="10.5" rx="3.5" fill="url(#m3d-2)" />
      <rect x="19.5" y="19.5" width="10.5" height="10.5" rx="3.5" fill="url(#m3d-1)" />
    </svg>
  );
}

const NAV_ITEMS = [
  { id: 'list', label: 'Tasks', Icon: TasksIcon3D },
  { id: 'kanban', label: 'Kanban', Icon: KanbanIcon3D },
  { id: 'calendar', label: 'Calendar', Icon: CalendarIcon3D },
  { id: 'analytics', label: 'Analytics', Icon: AnalyticsIcon3D },
  { id: 'menu', label: 'Menu', Icon: MenuIcon3D },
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
    <nav className="mobile-tabbar-nav" aria-label="Mobile Navigation">
      <div className="mobile-tabbar-surface">
        <div className="mobile-tabbar-row">
          {NAV_ITEMS.map((item, index) => {
            const isActive = index === activeIndex;
            const IconComponent = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`mobile-tabbar-item ${isActive ? 'is-active' : ''}`}
                onClick={() => handleClick(item)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                aria-expanded={item.id === 'menu' ? isDrawerOpen : undefined}
              >
                <span className="mobile-tabbar-icon">
                  <IconComponent />
                </span>
                <span className="mobile-tabbar-label">{item.label}</span>
              </button>
            );
          })}
        </div>
        <div className="mobile-tabbar-home-indicator" aria-hidden="true" />
      </div>
    </nav>
  );
}
