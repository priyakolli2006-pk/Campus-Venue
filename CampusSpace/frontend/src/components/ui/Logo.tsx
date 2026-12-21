import React from 'react';

interface LogoProps {
  size?: number;
  lightText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 30, lightText = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={lightText ? '#315C50' : '#183A37'}
        />
        {/* Minimal architectural campus bays */}
        <path d="M7 23V11L13 8V23H7Z" fill="#D8C3A5" />
        <path d="M15 23V12L21 9V23H15Z" fill="#FFFFFF" fillOpacity="0.9" />
        <path d="M23 23V15L26 13.5V23H23Z" fill="#FFFFFF" fillOpacity="0.65" />
        <rect x="6" y="23" width="20" height="2" rx="1" fill="#D8C3A5" />
      </svg>
      <span
        className={[
          'text-[19px] font-bold tracking-tight leading-none',
          lightText ? 'text-white' : 'text-[#183A37]',
        ].join(' ')}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Campus<span className={lightText ? 'text-[#D8C3A5]' : 'text-[#315C50]'}>Space</span>
      </span>
    </span>
  );
};
