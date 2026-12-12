import React from 'react';

interface StudentAvatarProps {
  gender?: 'male' | 'female';
  variant?: number;
  size?: number;
  className?: string;
}

const SKIN_TONES = ['#F3C3A3', '#EAB694', '#DDA37F', '#F6CCB0'];
const BG_COLORS = ['#FCE7DC', '#FDE9DF', '#F8E3D8', '#FCECDF'];

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  gender = 'male',
  variant = 0,
  size = 68,
  className = '',
}) => {
  const idx = Math.abs(variant) % 4;
  const skin = SKIN_TONES[idx];
  const bg = BG_COLORS[idx];

  if (gender === 'female') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <circle cx="50" cy="50" r="48" fill={bg} />
        {/* Hijab / Shayla */}
        <path
          d="M22 92C23 70 33 61 50 61C67 61 77 70 78 92"
          fill="#FFFFFF"
          stroke="#2C2C2C"
          strokeWidth="2.5"
        />
        <path
          d="M26 52C26 30 36 20 50 20C64 20 74 30 74 52C74 66 67 74 50 74C33 74 26 66 26 52Z"
          fill="#FFFFFF"
          stroke="#2C2C2C"
          strokeWidth="2.5"
        />
        {/* Inner Maroon Trim */}
        <path
          d="M30 48C30 33 38 25 50 25C62 25 70 33 70 48"
          stroke="#7A2035"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Face */}
        <circle cx="50" cy="48" r="17" fill={skin} stroke="#2C2C2C" strokeWidth="2.2" />
        {/* Eyes */}
        <circle cx="43.5" cy="47" r="2.3" fill="#231F20" />
        <circle cx="56.5" cy="47" r="2.3" fill="#231F20" />
        <circle cx="44.2" cy="46.2" r="0.8" fill="#FFFFFF" />
        <circle cx="57.2" cy="46.2" r="0.8" fill="#FFFFFF" />
        {/* Blush */}
        <ellipse cx="39" cy="52" rx="3" ry="1.7" fill="#E5967E" opacity="0.55" />
        <ellipse cx="61" cy="52" rx="3" ry="1.7" fill="#E5967E" opacity="0.55" />
        {/* Smile */}
        <path
          d="M45 55C47 57.5 53 57.5 55 55"
          stroke="#231F20"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Warm circular backdrop matching mockup */}
      <circle cx="50" cy="50" r="48" fill={bg} />

      {/* Ghutra (white drape behind shoulders) */}
      <path
        d="M23 89C23 64 31 53 50 53C69 53 77 64 77 89"
        fill="#FFFFFF"
        stroke="#2B2B2B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Thobe Collar */}
      <path
        d="M33 89C35 77 41 72 50 72C59 72 65 77 67 89"
        fill="#FAFAFA"
        stroke="#2B2B2B"
        strokeWidth="2.2"
      />
      <path d="M50 72V89" stroke="#D1D5DB" strokeWidth="1.6" />

      {/* Ghutra side folds */}
      <path
        d="M28 45C25 58 24 72 25 87"
        stroke="#CBD5E1"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M72 45C75 58 76 72 75 87"
        stroke="#CBD5E1"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Ears */}
      <circle cx="32.5" cy="49" r="3.5" fill={skin} stroke="#2B2B2B" strokeWidth="1.8" />
      <circle cx="67.5" cy="49" r="3.5" fill={skin} stroke="#2B2B2B" strokeWidth="1.8" />

      {/* Face */}
      <path
        d="M34 43C34 34 41 28 50 28C59 28 66 34 66 43V51C66 60 59 67 50 67C41 67 34 60 34 51V43Z"
        fill={skin}
        stroke="#2B2B2B"
        strokeWidth="2.3"
      />

      {/* Hair peek */}
      <path
        d="M36 39C40 34 60 34 64 39"
        stroke="#2C2421"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Ghutra top dome */}
      <path
        d="M27 42C27 25 37 16 50 16C63 16 73 25 73 42C66 36 58 34 50 34C42 34 34 36 27 42Z"
        fill="#FFFFFF"
        stroke="#2B2B2B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Black Egal (twin cords) */}
      <path
        d="M28 31C35 27 65 27 72 31"
        stroke="#1F1F1F"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <path
        d="M29 27C36 23.5 64 23.5 71 27"
        stroke="#2D2D2D"
        strokeWidth="3.6"
        strokeLinecap="round"
      />

      {/* Eyebrows */}
      <path d="M39 43.5C41 42 44.5 42 46.5 43.5" stroke="#2B2B2B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M53.5 43.5C55.5 42 59 42 61 43.5" stroke="#2B2B2B" strokeWidth="1.8" strokeLinecap="round" />

      {/* Eyes */}
      <circle cx="43" cy="48.5" r="2.4" fill="#1F1F1F" />
      <circle cx="57" cy="48.5" r="2.4" fill="#1F1F1F" />
      <circle cx="43.8" cy="47.7" r="0.9" fill="#FFFFFF" />
      <circle cx="57.8" cy="47.7" r="0.9" fill="#FFFFFF" />

      {/* Optional glasses on variant 2 */}
      {idx === 2 && (
        <g stroke="#545454" strokeWidth="1.5" fill="none">
          <circle cx="43" cy="48.5" r="5" />
          <circle cx="57" cy="48.5" r="5" />
          <path d="M48 48.5H52" />
        </g>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="38.5" cy="53.5" rx="3" ry="1.6" fill="#E5967E" opacity="0.55" />
      <ellipse cx="61.5" cy="53.5" rx="3" ry="1.6" fill="#E5967E" opacity="0.55" />

      {/* Cheerful Smile */}
      <path
        d="M44.5 56.5C47 59.5 53 59.5 55.5 56.5"
        stroke="#2B2B2B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};
