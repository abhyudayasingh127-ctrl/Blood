interface BloodDropLogoProps {
  size?: number;
  className?: string;
}

export function BloodDropLogo({ size = 36, className = '' }: BloodDropLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="kcbbDropGrad" x1="16" y1="6" x2="48" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="65%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
      </defs>
      <path
        d="M32 5C32 5 11 27.6 11 41.2C11 52.8 20.4 60 32 60C43.6 60 53 52.8 53 41.2C53 27.6 32 5 32 5Z"
        fill="url(#kcbbDropGrad)"
      />
      <path
        d="M28.5 34.5V29.5C28.5 28.67 29.17 28 30 28H34C34.83 28 35.5 28.67 35.5 29.5V34.5H40.5C41.33 34.5 42 35.17 42 36V40C42 40.83 41.33 41.5 40.5 41.5H35.5V46.5C35.5 47.33 34.83 48 34 48H30C29.17 48 28.5 47.33 28.5 46.5V41.5H23.5C22.67 41.5 22 40.83 22 40V36C22 35.17 22.67 34.5 23.5 34.5H28.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M19.5 41.5C19.5 35.8 22.7 29.1 26.8 22.8"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
