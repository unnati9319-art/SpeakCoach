import React from 'react';

export default function BrandMark({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="speakcoach-ray-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff8585" />
          <stop offset="55%" stopColor="#ff6363" />
          <stop offset="100%" stopColor="#e5484d" />
        </linearGradient>
      </defs>
      <rect
        x="4.5"
        y="4.5"
        width="23"
        height="23"
        rx="6"
        transform="rotate(45 16 16)"
        fill="url(#speakcoach-ray-grad)"
        fillOpacity="0.16"
        stroke="url(#speakcoach-ray-grad)"
        strokeWidth="1.6"
      />
      <path
        d="M11 16.5V15.5M14.3 19.5V12.5M17.7 21V11M21 17.5V14.5"
        stroke="url(#speakcoach-ray-grad)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
