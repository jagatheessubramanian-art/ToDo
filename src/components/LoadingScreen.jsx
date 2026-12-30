import React from 'react';

export default function LoadingScreen({ isVisible }) {
  return (
    <div
      className={`app-loading-screen hud-loading-screen ${!isVisible ? 'is-hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading TaskFlow"
      aria-hidden={!isVisible}
    >
      {/* Centerpiece: Outlined LOADING wordmark with animated liquid wave fill */}
      <div className="hud-loading-stage" aria-hidden="true">
        <svg
          className="hud-loading-svg"
          viewBox="0 0 820 140"
          xmlns="http://www.w3.org/2000/svg"
          role="presentation"
        >
          <defs>
            <clipPath id="loadingTextClip">
              <text
                x="50%"
                y="54%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="hud-loading-text-shape"
              >
                LOADING
              </text>
            </clipPath>
          </defs>

          {/* Animated liquid wave filling strictly inside the LOADING letterforms */}
          <g clipPath="url(#loadingTextClip)">
            <g className="hud-wave-slider">
              <path
                className="hud-wave-fill"
                d="M-860 0 L0 0 Q20 26 0 52 T0 104 T0 140 L-860 140 Z"
              />
            </g>
            {/* Secondary trailing ripple for liquid depth */}
            <g className="hud-wave-slider hud-wave-slider-alt">
              <path
                className="hud-wave-fill hud-wave-fill-alt"
                d="M-860 0 L0 0 Q-22 32 0 64 T0 120 L0 140 L-860 140 Z"
              />
            </g>
          </g>

          {/* Crisp hollow outline stroke sitting over the wave */}
          <text
            x="50%"
            y="54%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="hud-loading-text-outline"
          >
            LOADING
          </text>
        </svg>
      </div>
    </div>
  );
}
