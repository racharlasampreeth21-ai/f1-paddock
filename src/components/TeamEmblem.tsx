interface TeamEmblemProps {
  teamId: string;
  className?: string;
}

export function TeamEmblem({ teamId, className = 'w-6 h-6' }: TeamEmblemProps) {
  switch (teamId) {
    case 'mercedes':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="2" />
          <path
            d="M18 5L20 16.6L29.6 24.2L18 19.2L6.4 24.2L16 16.6L18 5Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'ferrari':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M8 6.5H28V19.5C28 26 22.8 29.8 18 31.5C13.2 29.8 8 26 8 19.5V6.5Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M12.5 12H23.5M14 16.8H22L18 25.5L14 16.8Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'mclaren':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 24.5C9.5 14.5 19.5 9.5 31 11.5C24.5 15 19.5 19.5 16.5 25.5C13 23.2 9.2 23.2 5 24.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'red-bull':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="11" stroke="currentColor" strokeWidth="2" />
          <path
            d="M7 22L16 14L20 19L29 12"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M12 24.5H24" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'aston-martin':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 15L18 12L32 15L26 22H10L4 15Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M9.5 17.5H26.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'williams':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 10.5L11.5 25.5L18 14L24.5 25.5L31 10.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'alpine':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 25L20 10H28L18 25H13.5L19.5 16H17L10.5 25H6Z"
            fill="currentColor"
          />
          <path d="M22 25L26.5 18.5H30L25.5 25H22Z" fill="currentColor" />
        </svg>
      );
    case 'haas':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M9.5 8V28M26.5 8V28M9.5 18H26.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="square"
          />
          <path d="M13.5 13H22.5M13.5 23H22.5" stroke="currentColor" strokeWidth="1.5" opacity="0.65" />
        </svg>
      );
    case 'racing-bulls':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 24L13 12H23L29 24"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 24L18 16L24.5 24"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'audi':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="9.5" cy="18" r="4.6" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="15.2" cy="18" r="4.6" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="20.8" cy="18" r="4.6" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="26.5" cy="18" r="4.6" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );
    case 'cadillac':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M6.5 12.5L18 8.5L29.5 12.5L25.8 23.8L18 27.5L10.2 23.8L6.5 12.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M12 15H24M13.5 19.5H22.5M18 11.5V24" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="7" width="22" height="22" rx="4" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
  }
}
