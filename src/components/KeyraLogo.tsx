import React from 'react';

interface KeyraLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  textColor?: string;
  iconOnly?: boolean;
}

export const KeyraLogo: React.FC<KeyraLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
  textColor = 'text-white',
  iconOnly = false,
}) => {
  const iconDimensions = {
    sm: { width: 24, height: 24 },
    md: { width: 32, height: 32 },
    lg: { width: 42, height: 42 },
    xl: { width: 56, height: 56 },
  }[size];

  const textSize = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-4xl',
  }[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Keyra Circuit Plug Icon */}
      <svg
        viewBox="0 0 100 115"
        width={iconDimensions.width}
        height={iconDimensions.height}
        className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.2)] transition-transform duration-300 group-hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top Antenna Traces & Nodes */}
        <path d="M 36 24 V 8" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="36" cy="6" r="5" fill="currentColor" />

        <path d="M 64 24 V 8" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="64" cy="6" r="5" fill="currentColor" />

        {/* Plug Body Shell */}
        <path
          d="M 18 24 H 82 Q 90 24 90 32 V 55 Q 90 76 72 82 H 28 Q 10 76 10 55 V 32 Q 10 24 18 24 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <line x1="10" y1="36" x2="90" y2="36" stroke="currentColor" strokeWidth="6" />

        {/* Inner Node Traces */}
        <path d="M 33 50 V 62" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="33" cy="48" r="5" fill="currentColor" />

        <path d="M 52 50 V 70" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="52" cy="48" r="5" fill="currentColor" />

        {/* Bottom Output Traces & Nodes */}
        <path d="M 33 78 V 98" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="33" cy="102" r="5" fill="currentColor" />

        <path d="M 52 78 V 108" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="52" cy="110" r="5" fill="currentColor" />

        <path d="M 70 74 Q 70 88 82 92" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="84" cy="92" r="5" fill="currentColor" />
      </svg>

      {/* Brand Text */}
      {!iconOnly && showText && (
        <span className={`font-bold ${textSize} ${textColor} tracking-tight font-sans drop-shadow-sm`}>
          Keyra
        </span>
      )}
    </div>
  );
};

export default KeyraLogo;
