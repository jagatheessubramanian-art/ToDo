import React from 'react';
import { PieChart, TrendingUp } from 'lucide-react';

export default function RightWidget({ counts, userName = 'Jack' }) {
  const total = counts.total || 0;
  const completed = counts.completed || 0;
  const inProgress = counts.in_progress || 0;
  const pending = counts.todo ?? (counts.active || 0);
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Donut chart math: circumference = 2 * PI * r
  // For r=36, circumference = 226.2
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const completedOffset = circumference - (completed / (total || 1)) * circumference;
  const inProgressOffset =
    circumference - ((completed + inProgress) / (total || 1)) * circumference;

  return (
    <aside className="pro-right-panel">
      {/* Friendly Robot Mascot Card */}
      <div className="pro-robot-card">
        <div className="robot-illustration-container">
          {/* Futuristic 3D-styled SVG Robot Mascot */}
          <svg
            className="robot-mascot-svg"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="robotGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <linearGradient id="sheetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
              <filter id="neonBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Glowing Aura behind Robot */}
            <circle cx="100" cy="100" r="75" fill="url(#robotGlow)" opacity="0.18" />

            {/* Antenna */}
            <line x1="100" y1="28" x2="100" y2="44" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
            <circle cx="100" cy="24" r="7" fill="#38bdf8" filter="url(#neonBlur)" />

            {/* Robot Head Outer */}
            <rect x="52" y="44" width="96" height="68" rx="30" fill="url(#bodyGrad)" stroke="#e2e8f0" strokeWidth="2" />

            {/* Ear muff widgets */}
            <rect x="44" y="62" width="10" height="28" rx="5" fill="#60a5fa" />
            <rect x="146" y="62" width="10" height="28" rx="5" fill="#60a5fa" />

            {/* Face Screen */}
            <rect x="62" y="52" width="76" height="52" rx="20" fill="url(#screenGrad)" />

            {/* Glowing Cyan Eyes */}
            <ellipse cx="82" cy="74" rx="7" ry="10" fill="#38bdf8" filter="url(#neonBlur)" />
            <ellipse cx="118" cy="74" rx="7" ry="10" fill="#38bdf8" filter="url(#neonBlur)" />
            {/* Catchlight */}
            <circle cx="80" cy="71" r="2.5" fill="#ffffff" />
            <circle cx="116" cy="71" r="2.5" fill="#ffffff" />

            {/* Smiling Cyan Mouth */}
            <path
              d="M90 90 Q100 97 110 90"
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              filter="url(#neonBlur)"
            />

            {/* Body */}
            <path
              d="M72 120 C72 114 78 112 85 112 L115 112 C122 112 128 114 128 120 L134 165 C134 172 128 176 120 176 L80 176 C72 176 66 172 66 165 Z"
              fill="url(#bodyGrad)"
            />

            {/* Clipboard / Tablet Held in Hands */}
            <rect
              x="84"
              y="118"
              width="60"
              height="72"
              rx="10"
              fill="url(#sheetGrad)"
              stroke="#60a5fa"
              strokeWidth="2"
            />
            {/* Tablet Clip */}
            <rect x="100" y="114" width="28" height="8" rx="4" fill="#cbd5e1" />
            {/* Checklist Lines */}
            <line x1="94" y1="134" x2="134" y2="134" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="146" x2="130" y2="146" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="158" x2="134" y2="158" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="170" x2="120" y2="170" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />

            {/* Robot Hands */}
            <circle cx="78" cy="144" r="9" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="146" cy="144" r="9" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />

            {/* Sparkles around robot */}
            <path d="M40 45 L42 50 L47 52 L42 54 L40 59 L38 54 L33 52 L38 50 Z" fill="#fbbf24" opacity="0.9" />
            <path d="M165 40 L167 44 L171 46 L167 48 L165 52 L163 48 L159 46 L163 44 Z" fill="#38bdf8" opacity="0.9" />
          </svg>
        </div>

        <div className="robot-text-wrap">
          <h3 className="robot-title">You're doing great!</h3>
          <p className="robot-subtitle">Keep going, {userName}! 🚀</p>
        </div>
      </div>

      {/* Quick Stats Donut Chart Card */}
      <div className="pro-quick-stats-card">
        <div className="quick-stats-header">
          <div className="quick-stats-icon-badge">
            <TrendingUp size={16} />
          </div>
          <h4 className="quick-stats-title">Quick Stats</h4>
        </div>

        <div className="donut-stats-content">
          {/* Circular Donut Graph */}
          <div className="donut-chart-wrapper">
            <svg className="donut-svg" viewBox="0 0 90 90">
              {/* Background Ring (Pending - Orange) */}
              <circle
                cx="45"
                cy="45"
                r={radius}
                className="donut-bg-ring"
                strokeWidth="11"
              />
              {/* In Progress Arc (Purple / Blue) */}
              {inProgress > 0 && (
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  className="donut-inprogress-ring"
                  strokeWidth="11"
                  strokeDasharray={circumference}
                  strokeDashoffset={inProgressOffset}
                  transform="rotate(-90 45 45)"
                />
              )}
              {/* Completed Arc (Cyan / Teal) */}
              <circle
                cx="45"
                cy="45"
                r={radius}
                className="donut-completed-ring"
                strokeWidth="11"
                strokeDasharray={circumference}
                strokeDashoffset={completedOffset}
                transform="rotate(-90 45 45)"
              />
            </svg>
            <div className="donut-center-label">
              <span className="donut-percentage">{percentage}%</span>
            </div>
          </div>

          {/* Legend Items */}
          <div className="donut-legend-col">
            <div className="donut-legend-item">
              <span className="legend-dot green-dot" />
              <span className="legend-name">Completed</span>
              <span className="legend-num">{completed}</span>
            </div>

            <div className="donut-legend-item">
              <span className="legend-dot purple-dot" />
              <span className="legend-name">In Progress</span>
              <span className="legend-num">{inProgress}</span>
            </div>

            <div className="donut-legend-item">
              <span className="legend-dot orange-dot" />
              <span className="legend-name">Pending</span>
              <span className="legend-num">{pending}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Inspiration Quote Card moved below Quick Stats */}
      <div className="sidebar-quote-card right-quote-widget">
        <p className="quote-text">
          <span className="quote-marks-inline quote-open" aria-hidden="true">“</span>
          Small steps, big changes!
          <span className="quote-marks-inline quote-close" aria-hidden="true">”</span>
        </p>
      </div>
    </aside>
  );
}
