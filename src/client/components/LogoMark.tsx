/** The app's compass-star mark. Drawn here so it needs no image file. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M16 3 L19.5 16 L16 29 L12.5 16 Z" fill="currentColor" />
      <path d="M3 16 L16 13 L29 16 L16 19 Z" fill="currentColor" opacity="0.5" />
    </svg>
  );
}
