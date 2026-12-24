/** The site's mark: the career in three steps, as on the timeline. (public/icon.svg is the same.) */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="9" height="4.4" rx="1" fill="var(--school)" />
      <rect x="7" y="9.8" width="8" height="4.4" rx="1" fill="var(--before)" />
      <rect x="11" y="15.6" width="11" height="4.4" rx="1" fill="var(--now)" />
    </svg>
  );
}

/** LinkedIn's mark: the icon library carries no brands. */
export function LinkedIn({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M4.4 2.6a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM2.8 7.8h3.3v9.6H2.8V7.8Zm5.3 0h3.1v1.3h.1c.4-.8 1.5-1.6 3.1-1.6 3.3 0 3.9 2.2 3.9 5v5H15v-4.4c0-1.1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.5H8.1V7.8Z" />
    </svg>
  );
}
