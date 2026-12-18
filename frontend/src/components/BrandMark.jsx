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
      <rect
        width="32"
        height="32"
        rx="10"
        className="fill-[#18121E] dark:fill-[#261C2E] transition-colors"
      />
      <path
        d="M10.5 17.5V14.5M14.2 21V11M17.8 22V10M21.5 18.5V13.5"
        stroke="#F8F4F9"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="24" cy="8.5" r="2.3" fill="#E83F6F" />
    </svg>
  );
}
