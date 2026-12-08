export interface LoaderProps {
  className?: string;
}

/** Brand overlay loader (`showLoader` → `#loader`): full-screen scrim with the Ticlick mark. Fixed to the viewport, so place it at the app root. */
export function Loader({ className }: LoaderProps) {
  return (
    <div id="loader" role="status" aria-label="Loading" className={className}>
      <svg width="62" height="60" viewBox="-1 -1 33 32" fill="none" aria-hidden="true">
        <path d="M5.06773 9.88996H11.766V5.62824H5.06773V0H0V21.6096C0 24.5141 0.68558 26.5291 2.05674 27.6594C3.4279 28.7897 5.27617 29.3549 7.60621 29.3549H11.7707V25.0514H5.07236V9.88996H5.06773Z" pathLength={1} className="ld-t" />
        <path d="M29.3309 20.619L20.5897 29.3601H13.4189L25.2869 17.4922L13.4236 5.62891H20.5944L29.3309 14.3654C31.0541 16.0932 31.0541 18.8911 29.3309 20.619Z" pathLength={1} className="ld-a" />
      </svg>
    </div>
  );
}
