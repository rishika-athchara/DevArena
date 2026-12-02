import React from 'react';
import { PlatformName } from '../types';

interface PlatformLogoProps {
  platform: PlatformName | string;
  className?: string;
  size?: number;
}

export const PlatformLogo: React.FC<PlatformLogoProps> = ({
  platform,
  className = '',
  size = 24,
}) => {
  const norm = (platform || '').toLowerCase().trim();

  // 1. Codeforces: Three vertical bars (Yellow, Blue, Red)
  if (norm.includes('codeforces')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Codeforces"
      >
        <title>Codeforces</title>
        {/* Yellow bar */}
        <rect x="2" y="10" width="4.5" height="11" rx="1.5" fill="#FFC107" />
        {/* Blue bar */}
        <rect x="9.5" y="4" width="4.5" height="17" rx="1.5" fill="#2196F3" />
        {/* Red bar */}
        <rect x="17" y="7" width="4.5" height="14" rx="1.5" fill="#F44336" />
      </svg>
    );
  }

  // 2. CodeChef: Iconic Chef Hat
  if (norm.includes('codechef')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="CodeChef"
      >
        <title>CodeChef</title>
        <path
          d="M7 11C5.34315 11 4 9.65685 4 8C4 6.34315 5.34315 5 7 5C7.21804 5 7.43126 5.02334 7.63673 5.06775C8.30752 3.82914 9.60533 3 11.1 3C12.5947 3 13.8925 3.82914 14.5633 5.06775C14.7687 5.02334 14.982 5 15.2 5C16.8569 5 18.2 6.34315 18.2 8C18.2 9.65685 16.8569 11 15.2 11"
          stroke="#C8A27C"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="#5D4037"
        />
        <path
          d="M6 11H16V16C16 17.1046 15.1046 18 14 18H8C6.89543 18 6 17.1046 6 16V11Z"
          fill="#D7CCC8"
          stroke="#C8A27C"
          strokeWidth="1.6"
        />
        <line x1="8.5" y1="13" x2="8.5" y2="16" stroke="#8D6E63" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="11" y1="13" x2="11" y2="16" stroke="#8D6E63" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="13.5" y1="13" x2="13.5" y2="16" stroke="#8D6E63" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M5 19H17" stroke="#A1887F" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // 3. LeetCode: Yellow/Orange Chevron
  if (norm.includes('leetcode')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="LeetCode"
      >
        <title>LeetCode</title>
        <path
          d="M14.5 4.5L7.5 11.5C6.7 12.3 6.7 13.7 7.5 14.5L14.5 21.5"
          stroke="#FFA116"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 13H18.5"
          stroke="#B8B8B8"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 4. HackerEarth: Green rounded square with bold 'H'
  if (norm.includes('hackerearth')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="HackerEarth"
      >
        <title>HackerEarth</title>
        <rect width="24" height="24" rx="6" fill="#32C264" />
        <path
          d="M7 6V18M17 6V18M7 12H17"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // 5. AtCoder: Black & white geometric crest / crown
  if (norm.includes('atcoder')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="AtCoder"
      >
        <title>AtCoder</title>
        <circle cx="12" cy="12" r="10.5" stroke="#71717A" strokeWidth="1.2" fill="#18181B" />
        <path
          d="M12 4L14.5 9.5L20 10.5L16 14.5L17 20L12 17.5L7 20L8 14.5L4 10.5L9.5 9.5L12 4Z"
          fill="#E4E4E7"
          stroke="#71717A"
          strokeWidth="0.8"
        />
      </svg>
    );
  }

  // 6. HackerRank: Green logo with bold white 'H'
  if (norm.includes('hackerrank')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="HackerRank"
      >
        <title>HackerRank</title>
        <rect width="24" height="24" rx="5" fill="#00EA64" />
        <path
          d="M7 5V19M17 5V19M7 12H17"
          stroke="#000000"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 7. GeeksforGeeks: Iconic green double curly braces { }
  if (norm.includes('geeksforgeeks') || norm.includes('gfg')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="GeeksforGeeks"
      >
        <title>GeeksforGeeks</title>
        <rect width="24" height="24" rx="5" fill="#0E2417" />
        <path
          d="M9 7C7 7 6 8 6 10V11C6 11.5 5.5 12 5 12C5.5 12 6 12.5 6 13V14C6 16 7 17 9 17"
          stroke="#2F8D46"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M15 7C17 7 18 8 18 10V11C18 11.5 18.5 12 19 12C18.5 12 18 12.5 18 13V14C18 16 17 17 15 17"
          stroke="#2F8D46"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 8. DevArena: Stylized 'D' + </> + Charcoal / Orange Ring
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="DevArena"
    >
      <title>DevArena</title>
      <path
        d="M11.5 21.5C15.5 12.2 24.8 6.5 35 7.2C45.2 7.9 53.5 14.8 56.2 24.5"
        stroke="#FF8C32"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M52.5 42.5C48.5 51.8 39.2 57.5 29 56.8C18.8 56.1 10.5 49.2 7.8 39.5"
        stroke="#FF6B00"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M18 16.5C18 15.6716 18.6716 15 19.5 15H33C42.9411 15 49.5 21.8 49.5 32C49.5 42.2 42.9411 49 33 49H19.5C18.6716 49 18 48.3284 18 47.5V16.5Z"
        fill="#1E1E1E"
        stroke="#FFFFFF"
        strokeWidth="3.8"
        strokeLinejoin="round"
      />
      <path d="M28.5 27.5L24.5 32L28.5 36.5" stroke="#FF8C32" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35 26L31.5 38" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M38 27.5L42 32L38 36.5" stroke="#FF8C32" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
