import React from 'react';

interface KafoLogoProps {
  variant?: 'white' | 'brand' | 'mono';
  className?: string;
}

export const KafoLogo: React.FC<KafoLogoProps> = ({
  variant = 'brand',
  className = 'w-11 h-11',
}) => {
  const outerStroke =
    variant === 'white' ? '#FFFFFF' : variant === 'mono' ? '#222222' : '#7A2035';
  const arrowStroke =
    variant === 'white' ? '#F8DFD6' : variant === 'mono' ? '#888888' : '#E5967E';

  return (
    <svg
      viewBox="0 0 120 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="شعار بصمة كفو KAFO"
    >
      {/* Outer fingerprint ridges */}
      <path
        d="M38 22C45 17 52 15 60 15C74 15 86 23 93 35"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M23 44C28 31 38 22 50 18"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M17 72C17 61 19 51 24 42"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M99 44C103 53 105 63 105 74C105 84 102 93 97 101"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Second layer ridges */}
      <path
        d="M27 77C26 67 27 56 31 46C37 33 48 25 60 25C75 25 87 36 92 52C95 62 95 73 92 84"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M24 96C20 89 18 82 18 75"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Third layer ridges */}
      <path
        d="M36 88C35 76 35 63 39 52C44 41 51 35 60 35C70 35 79 44 83 57C86 67 85 78 82 88"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Fourth inner ridges */}
      <path
        d="M45 96C44 85 44 72 47 62C49 54 53 48 58 46"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M73 51C76 58 77 68 75 79C73 87 70 94 67 100"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Bottom curves */}
      <path
        d="M34 108C40 103 44 96 47 88"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M55 113C61 107 66 99 70 89"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M74 111C80 105 85 98 89 90"
        stroke={outerStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Central upward growth arrow (Peach / Accent) */}
      <path
        d="M42 112C53 102 60 85 60 63V44"
        stroke={arrowStroke}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M48 56L60 42L72 56"
        stroke={arrowStroke}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
