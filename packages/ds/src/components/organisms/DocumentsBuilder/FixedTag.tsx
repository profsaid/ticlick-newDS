/** "Fixed" pill with a lock (`fixedTagS`): the type of a fixed question / document is locked. */
export function FixedTag({ title = 'Fixed: type is locked' }: { title?: string }) {
  return (
    <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-primary-100 text-primary-1000 text-xs font-medium shrink-0" title={title} data-fixed-tag>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      Fixed
    </span>
  );
}
