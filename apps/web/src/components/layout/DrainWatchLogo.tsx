export function DrainWatchLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#143e32" />
      <path d="M10 27.5c5.8-6.3 12.7-6.3 18.5 0S40.4 33.8 44 27.5" fill="none" stroke="#8dd39b" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M10 34c5.8-6.3 12.7-6.3 18.5 0S40.4 40.3 44 34" fill="none" stroke="#4ea975" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
      <path d="M24 8c-4.1 5.1-6.4 8.3-6.4 11.3a6.4 6.4 0 0 0 12.8 0C30.4 16.3 28.1 13.1 24 8Z" fill="#f4c56b" />
      <path d="M24 14.2v7.2" stroke="#fff7df" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
