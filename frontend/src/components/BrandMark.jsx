import React from 'react';

export default function BrandMark({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sayableMarkGrad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="55%" stopColor="#E83F6F" />
          <stop offset="100%" stopColor="#FFBF00" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="12" fill="url(#sayableMarkGrad)" />
      {/* Playful soundwave silhouette inside organic speech bubble shape */}
      <path
        d="M11.5 19.5V16.5M15.8 23.5V12.5M20.2 24.5V11.5M24.5 20.5V15.5"
        stroke="#FFF9F5"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="27.5" cy="8.5" r="2.2" fill="#FFF9F5" fillOpacity="0.92" />
    </svg>
  );
}
