import React from 'react';

interface SymbolProps {
  className?: string;
}

/** Minimal botanical contour figure for subtle low-opacity background texture */
export const BotanicalBackdropFigure: React.FC<SymbolProps> = ({ className = 'w-72 h-72' }) => (
  <svg
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="0.8" />
    <circle cx="120" cy="120" r="72" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 5" />
    <path
      d="M120 36C120 82 88 118 46 120C88 122 120 158 120 204C120 158 152 122 194 120C152 118 120 82 120 36Z"
      stroke="currentColor"
      strokeWidth="0.9"
    />
    <path
      d="M68 68C94 94 146 146 172 172M172 68C146 94 94 146 68 172"
      stroke="currentColor"
      strokeWidth="0.6"
    />
  </svg>
);

/** Minimal fine-line facial profile & skincare drop contour for low-opacity background */
export const FacialContourFigure: React.FC<SymbolProps> = ({ className = 'w-64 h-64' }) => (
  <svg
    viewBox="0 0 220 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M110 26C145 58 168 96 168 132C168 166 142 194 110 194C78 194 52 166 52 132C52 96 75 58 110 26Z"
      stroke="currentColor"
      strokeWidth="0.9"
    />
    <path
      d="M110 54C132 78 146 104 146 130C146 152 130 170 110 170"
      stroke="currentColor"
      strokeWidth="0.7"
    />
    <circle cx="110" cy="130" r="8" stroke="currentColor" strokeWidth="0.8" />
  </svg>
);

/** Refined full-width gold hairline seam with centered diamond ornament for section transitions */
export const SectionDivider: React.FC = () => (
  <div aria-hidden="true" className="relative h-0 z-20 select-none pointer-events-none">
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 flex items-center -translate-y-1/2">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#7A5B24]/75 to-[#D4B47A]" />
      <div className="mx-3.5 flex items-center gap-1.5 shrink-0">
        <span className="w-1 h-1 rotate-45 bg-[#7A5B24]" />
        <span className="w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-[#D4B47A] to-[#7A5B24] ring-1 ring-[#111111]/25" />
        <span className="w-1 h-1 rotate-45 bg-[#7A5B24]" />
      </div>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#7A5B24]/75 to-[#D4B47A]" />
    </div>
  </div>
);
