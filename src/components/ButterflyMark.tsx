import React from 'react';

interface ButterflyMarkProps {
  className?: string;
}

export const ButterflyMark: React.FC<ButterflyMarkProps> = ({ className = 'w-5 h-5' }) => {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Upper left wing */}
      <path
        d="M15.6 15.2C14.2 10.6 9.8 6.4 5.2 6.8C3.1 7 2.4 9.5 3.6 12.1C4.8 14.7 8.8 16.5 15.2 16.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Upper right wing */}
      <path
        d="M16.4 15.2C17.8 10.6 22.2 6.4 26.8 6.8C28.9 7 29.6 9.5 28.4 12.1C27.2 14.7 23.2 16.5 16.8 16.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower left wing */}
      <path
        d="M15.4 16.8C11.2 17.1 7.6 19.6 7.4 22.4C7.2 24.4 9.2 25.5 11.4 24.3C13.6 23.1 15.1 20.1 15.6 17.4"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower right wing */}
      <path
        d="M16.6 16.8C20.8 17.1 24.4 19.6 24.6 22.4C24.8 24.4 22.8 25.5 20.6 24.3C18.4 23.1 16.9 20.1 16.4 17.4"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Body & antennae */}
      <path
        d="M16 11.5V22.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M15.8 11.5C15.1 9.4 14 8.2 12.8 7.6M16.2 11.5C16.9 9.4 18 8.2 19.2 7.6"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
};
