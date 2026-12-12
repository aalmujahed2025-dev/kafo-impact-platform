import React from 'react';
import { SHIELD_METADATA } from '../data/competencies';
import { ShieldLevel } from '../types';

interface ShieldBadgeProps {
  level: ShieldLevel;
  size?: number;
  className?: string;
}

export const ShieldBadge: React.FC<ShieldBadgeProps> = ({
  level,
  size = 30,
  className = '',
}) => {
  const meta = SHIELD_METADATA[level];

  return (
    <div
      className={`inline-flex items-center justify-center drop-shadow-xs ${className}`}
      title={`${meta.nameAr} - ${meta.descriptionAr}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Shield Frame */}
        <path
          d="M20 3L35 8.5V20.5C35 30.2 28.5 37.8 20 41C11.5 37.8 5 30.2 5 20.5V8.5L20 3Z"
          fill={meta.secondaryColor}
          stroke={meta.primaryColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M20 6.5L31.5 10.8V20.4C31.5 28.2 26.4 34.4 20 37.2C13.6 34.4 8.5 28.2 8.5 20.4V10.8L20 6.5Z"
          fill="#FFFFFF"
          fillOpacity="0.65"
        />

        {/* Icon inside shield per level */}
        {level === 'falcon' && (
          <g fill={meta.primaryColor}>
            {/* Falcon silhouette */}
            <path d="M20 12C22.5 12 24.5 13.8 24.5 16C24.5 16.8 24.2 17.5 23.7 18.1L27 22.5L23 22L21.5 28.5L20 26L18.5 28.5L17 22L13 22.5L16.3 18.1C15.8 17.5 15.5 16.8 15.5 16C15.5 13.8 17.5 12 20 12Z" />
          </g>
        )}

        {level === 'knight' && (
          <g stroke={meta.primaryColor} strokeWidth="2.2" strokeLinecap="round">
            {/* Crossed swords */}
            <path d="M13 28L27 14" />
            <path d="M27 28L13 14" />
            <path d="M12 24L16 28" />
            <path d="M28 24L24 28" />
          </g>
        )}

        {level === 'nakhuda' && (
          <g fill={meta.primaryColor}>
            {/* Traditional Qatari Dhow Sail & Hull */}
            <path d="M20 11L27 23H14L20 11Z" />
            <path d="M12 25H28L25.5 29.5H14.5L12 25Z" />
          </g>
        )}

        {level === 'kafo' && (
          <g stroke={meta.primaryColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Fingerprint crown / upward arrow */}
            <path d="M14 25C14 19 16.5 15 20 15C23.5 15 26 19 26 25" />
            <path d="M20 29V18" stroke="#E5967E" strokeWidth="2.5" />
            <path d="M17 21L20 17.5L23 21" stroke="#E5967E" strokeWidth="2.5" />
          </g>
        )}
      </svg>
    </div>
  );
};
