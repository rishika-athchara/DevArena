import React, { useId } from 'react';
import { useApp } from '../context/AppContext';

export interface DevArenaLogoProps {
  variant?: 'auto' | 'dark' | 'light' | 'mono' | 'icon';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  showTagline?: boolean;
  tagline?: string;
  className?: string;
}

const SIZE_MAP = {
  xs: { icon: 24, title: 'text-sm', tagline: 'text-[8px]', gap: 'gap-2' },
  sm: { icon: 32, title: 'text-base', tagline: 'text-[9px]', gap: 'gap-2.5' },
  md: { icon: 38, title: 'text-lg', tagline: 'text-[10px]', gap: 'gap-3' },
  lg: { icon: 44, title: 'text-2xl', tagline: 'text-[11px]', gap: 'gap-3.5' },
  xl: { icon: 54, title: 'text-3xl', tagline: 'text-xs', gap: 'gap-4' },
};

export const DevArenaLogo: React.FC<DevArenaLogoProps> = ({
  variant = 'auto',
  size = 'md',
  showWordmark = variant !== 'icon',
  showTagline = false,
  tagline = 'Compete. Code. Conquer.',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  let themeMode: 'dark' | 'light' = 'dark';
  try {
    const ctx = useApp();
    themeMode = ctx.theme;
  } catch {
    themeMode = 'dark';
  }

  const effectiveVariant =
    variant === 'auto' ? (themeMode === 'light' ? 'light' : 'dark') : variant;

  const isLight = effectiveVariant === 'light';
  const isMono = effectiveVariant === 'mono';

  const dims = SIZE_MAP[size];
  const orangeGradId = `da-orange-${uid}`;
  const ringGradId = `da-ring-${uid}`;

  const dFill = isMono ? 'none' : isLight ? '#FFFFFF' : '#1E1E1E';
  const dStroke = isMono ? 'currentColor' : isLight ? '#1E1E1E' : '#FFFFFF';
  const slashStroke = isMono ? 'currentColor' : isLight ? '#1E1E1E' : '#FFFFFF';
  const bracketStroke = isMono ? 'currentColor' : `url(#${orangeGradId})`;
  const ringStroke = isMono ? 'currentColor' : `url(#${ringGradId})`;

  return (
    <div className={`inline-flex items-center ${dims.gap} select-none ${className}`}>
      <svg
        width={dims.icon}
        height={dims.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-200 group-hover:scale-105"
        aria-label="DevArena"
        role="img"
      >
        <defs>
          <linearGradient id={orangeGradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9E44" />
            <stop offset="50%" stopColor="#FF8C32" />
            <stop offset="100%" stopColor="#FF6B00" />
          </linearGradient>
          <linearGradient id={ringGradId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8C32" />
            <stop offset="100%" stopColor="#FF6B00" />
          </linearGradient>
        </defs>

        {/* Competitive Arena Orbital Arcs */}
        <path
          d="M11.5 21.5C15.5 12.2 24.8 6.5 35 7.2C45.2 7.9 53.5 14.8 56.2 24.5"
          stroke={ringStroke}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M52.5 42.5C48.5 51.8 39.2 57.5 29 56.8C18.8 56.1 10.5 49.2 7.8 39.5"
          stroke={ringStroke}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="8" cy="31" r="2.3" fill={isMono ? 'currentColor' : '#FF8C32'} />
        <circle cx="56" cy="33" r="2.3" fill={isMono ? 'currentColor' : '#FF6B00'} />

        {/* Stylized Geometric 'D' Frame */}
        <path
          d="M18 16.5C18 15.6716 18.6716 15 19.5 15H33C42.9411 15 49.5 21.8 49.5 32C49.5 42.2 42.9411 49 33 49H19.5C18.6716 49 18 48.3284 18 47.5V16.5Z"
          fill={dFill}
          stroke={dStroke}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Integrated Programming Symbol </> Inside 'D' */}
        <path
          d="M28.5 27.5L24.5 32L28.5 36.5"
          stroke={bracketStroke}
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M35 26L31.5 38"
          stroke={slashStroke}
          strokeWidth="2.7"
          strokeLinecap="round"
        />
        <path
          d="M38 27.5L42 32L38 36.5"
          stroke={bracketStroke}
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <div className={`${dims.title} font-black tracking-tight flex items-center`}>
            <span className={isMono ? 'text-current' : isLight ? 'text-[#1E1E1E]' : 'text-white'}>
              Dev
            </span>
            <span className={isMono ? 'text-current opacity-80' : isLight ? 'text-[#FF6B00]' : 'text-[#FF8C32]'}>
              Arena
            </span>
          </div>
          {showTagline && (
            <span
              className={`${dims.tagline} font-semibold tracking-wider uppercase ${
                isMono
                  ? 'text-current opacity-70'
                  : isLight
                  ? 'text-[#525252]'
                  : 'text-[#B8B8B8]'
              }`}
            >
              {tagline}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
