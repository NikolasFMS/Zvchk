import React from 'react';

export const BrandIcon: React.FC<{className?: string}> = ({className = 'w-9 h-9'}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="sb-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E416A" />
        <stop offset="100%" stopColor="#0E223A" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#sb-bg)" />
    <path
      d="M21 15 L47 32 L21 49 Z"
      stroke="#F5B23E"
      strokeWidth="2.5"
      strokeLinejoin="round"
      transform="translate(2, 1.5)"
      opacity="0.92"
    />
    <path
      d="M17.5 16.5 C17.5 14.5 19.6 13.4 21.3 14.4 L45.2 29.8 C46.7 30.8 46.7 33.1 45.2 34.1 L21.3 49.5 C19.6 50.5 17.5 49.4 17.5 47.4 Z"
      fill="#FFFFFF"
    />
    <path d="M29.2 32 L36 28.2 A7.6 7.6 0 1 0 36 35.8 Z" fill="#EB5E3C" />
    <path
      d="M48.5 23 C52.2 27.3 52.2 36.7 48.5 41"
      stroke="#64A8E0"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M53.2 18.5 C58.2 24.8 58.2 39.2 53.2 45.5"
      stroke="#FF7652"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);

export const ProgressPacIcon: React.FC<{className?: string}> = ({className = 'w-5 h-5'}) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M14 14 L23.5 8.5 A11 11 0 1 0 23.5 19.5 Z" fill="currentColor" />
  </svg>
);

export const DoubleSoundBadgeIcon: React.FC<{
  variant: 'light' | 'dark';
  className?: string;
}> = ({variant, className = 'w-6 h-6'}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 5.5 L29 16 L4 26.5 Z"
      fill={variant === 'light' ? '#5398D4' : '#18375A'}
      stroke={variant === 'light' ? '#367AB6' : '#64A8E0'}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M12.5 12 V20 M8.5 16 H16.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const GlassesIcon: React.FC<{
  role: 'guesser' | 'director';
  className?: string;
}> = ({role, className = 'w-8 h-5'}) => (
  <svg viewBox="0 0 56 28" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 9 C4 5.5 7 3 11 3 H45 C49 3 52 5.5 52 9 V19 C52 22.5 48.5 25 44 25 H35 C32 25 30 20 28 20 C26 20 24 25 21 25 H12 C7.5 25 4 22.5 4 19 V9 Z"
      fill={role === 'guesser' ? '#F3F6FA' : '#4B93D4'}
      stroke={role === 'guesser' ? '#163352' : '#163352'}
      strokeWidth="2.2"
    />
    {role === 'guesser' ? (
      <>
        <path d="M13 10 L21 18 M21 10 L13 18" stroke="#EB5E3C" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M35 14 L42 10 V18 Z" fill="#4B93D4" />
      </>
    ) : (
      <>
        <path d="M13 10 L21 14 L13 18 Z" fill="#FFFFFF" />
        <path d="M36 10 V18 M32 14 H40" stroke="#F5B23E" strokeWidth="2.6" strokeLinecap="round" />
      </>
    )}
  </svg>
);

export const SoundBoxBackground: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden select-none" aria-hidden="true">
    {/* Subtle top-right rulebook geometric cluster */}
    <svg
      viewBox="0 0 220 220"
      className="absolute -top-8 -right-8 w-44 h-44 opacity-[0.14] dark:opacity-[0.12]"
      fill="none"
    >
      <g transform="translate(135 72) rotate(22)">
        <rect x="-26" y="-8" width="52" height="16" rx="8" fill="#EB5E3C" />
        <rect x="-8" y="-26" width="16" height="52" rx="8" fill="#EB5E3C" />
      </g>
      <path
        d="M36 52 Q52 34 68 52 T100 52"
        stroke="#E8A025"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="88" cy="120" r="6" fill="#4B93D4" />
      <circle cx="165" cy="140" r="10" fill="#4B93D4" />
    </svg>

    {/* Subtle bottom-left rulebook acoustic shapes */}
    <svg
      viewBox="0 0 220 220"
      className="absolute -bottom-10 -left-10 w-48 h-48 opacity-[0.13] dark:opacity-[0.11]"
      fill="none"
    >
      <path d="M40 165 L125 110 L40 55 Z" stroke="#4B93D4" strokeWidth="10" strokeLinejoin="round" />
      <circle cx="155" cy="155" r="14" fill="#E8A025" />
      <circle cx="122" cy="175" r="6" fill="#EB5E3C" />
    </svg>
  </div>
);
