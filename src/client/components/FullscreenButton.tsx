/** The button that starts show mode, with the usual four-corners fullscreen icon. */
export function FullscreenButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="button button--secondary button--icon"
      aria-label="Show fullscreen"
      title="Show fullscreen"
      onClick={onClick}
    >
      <svg
        className="fullscreen-icon"
        viewBox="0 0 20 20"
        width="20"
        height="20"
        aria-hidden="true"
      >
        <path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" />
      </svg>
    </button>
  );
}
