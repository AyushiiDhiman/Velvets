import React, { useId } from 'react';
import './Logo.css';

const Logo = ({ size = 32, text = false }) => {
  const id = useId().replace(/:/g, '');
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Velvets logo">
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f0a1ab" />
            <stop offset="1" stopColor="#e6b980" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill={`url(#g${id})`} />
        <path d="M6 50c10-8 18-8 26 0s16 8 26 0" fill="none" stroke="#2b0c19" strokeOpacity=".16" strokeWidth="3" strokeLinecap="round" />
        <path d="M25 41V19l21-4v22" fill="none" stroke="#2b0c19" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="21" cy="42" r="5.5" fill="#2b0c19" />
        <circle cx="42" cy="38" r="5.5" fill="#2b0c19" />
      </svg>
      {text && <span className="logo-text">Velvets</span>}
    </span>
  );
};

export default Logo;