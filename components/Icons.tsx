type P = { size?: number; className?: string };

/** The size of an icon, in px as designed: in rem, so it grows with the page (globals.css). */
const box = (size: number) => ({ width: `${size / 16}rem`, height: `${size / 16}rem` });

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Page = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <path {...line} d="M11.5 2.75H6a1.5 1.5 0 0 0-1.5 1.5v11.5a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5V6.75l-4-4Zm0 0v4h4M7.5 10.5h5M7.5 13.5h5" />
  </svg>
);

export const Copy = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <rect {...line} x="7" y="7" width="10" height="10" rx="2" />
    <path {...line} d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5h7.5A1.5 1.5 0 0 1 13 4v.5" />
  </svg>
);

export const Check = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <path {...line} d="m4 10.5 4 4 8-9" />
  </svg>
);

export const ArrowDown = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <path {...line} d="M10 4v11M5.5 10.5 10 15l4.5-4.5" />
  </svg>
);

export const Mail = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <rect {...line} x="2.75" y="4.5" width="14.5" height="11" rx="2" />
    <path {...line} d="m3.5 6 6.5 5 6.5-5" />
  </svg>
);

export const Phone = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <path {...line} d="M5.2 2.8h2.3l1.2 3.6-1.6 1.1a9.6 9.6 0 0 0 5.4 5.4l1.1-1.6 3.6 1.2v2.3a1.6 1.6 0 0 1-1.7 1.6A14 14 0 0 1 3.6 4.5a1.6 1.6 0 0 1 1.6-1.7Z" />
  </svg>
);

export const LinkedIn = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <path fill="currentColor" d="M4.4 2.6a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM2.8 7.8h3.3v9.6H2.8V7.8Zm5.3 0h3.1v1.3h.1c.4-.8 1.5-1.6 3.1-1.6 3.3 0 3.9 2.2 3.9 5v5H15v-4.4c0-1.1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.5H8.1V7.8Z" />
  </svg>
);

export const Pin = ({ size = 18, className }: P) => (
  <svg className={className} {...box(size)} viewBox="0 0 20 20" aria-hidden="true">
    <path {...line} d="M10 17.5s5.5-5 5.5-9.2a5.5 5.5 0 0 0-11 0c0 4.2 5.5 9.2 5.5 9.2Z" />
    <circle {...line} cx="10" cy="8.3" r="2" />
  </svg>
);

/** The mark: a globe with a satellite on a tilted orbit. */
export const LogoMark = ({ className }: P) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <ellipse cx="12" cy="12" rx="10.6" ry="4.2" transform="rotate(-24 12 12)" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
    <circle className="logo__sat" cx="20.9" cy="6.85" r="1.9" />
  </svg>
);
