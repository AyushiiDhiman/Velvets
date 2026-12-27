import React from 'react';

const paths = {
  play:     <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" />,
  heart:    <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.8a4.2 4.2 0 0 1 7.5 2.4c0 5.7-7.5 10.3-7.5 10.3z" />,
  bookmark: <path d="M6.5 4h11v16.5L12 16.8l-5.5 3.7z" />,
  plus:     <path d="M12 5v14M5 12h14" />,
  check:    <path d="M5 12.5l4.5 4.5L19 7.5" />,
  close:    <path d="M6 6l12 12M18 6L6 18" />,
  search:   <g><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></g>,
  trash:    <path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7" />,
  shuffle:  <path d="M4 7h3.5c4 0 5 10 9 10H20M4 17h3.5c1.6 0 2.7-1.6 3.7-3.4M13 9.4C14 8 15 7 16.5 7H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5" />,
  note:     <path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18zm10-2a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 19 16z" />,
  back:     <path d="M15 5l-7 7 7 7" />,
  next:     <path d="M9 5l7 7-7 7" />,
  pause:    <g fill="currentColor" stroke="none"><rect x="6.5" y="5" width="4" height="14" rx="1" /><rect x="13.5" y="5" width="4" height="14" rx="1" /></g>,
  external: <path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5" />,
  book:     <path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v15H6.5A1.5 1.5 0 0 0 5 20.5zM5 20.5V5.5M9 8h6" />,
  logout:   <path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9" />,
};

const Icon = ({ name, size = 18, filled = false, className = '' }) => (
  <svg
    className={`icon ${className}`}
    width={size} height={size} viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" focusable="false"
  >
    {paths[name]}
  </svg>
);

export default Icon;
