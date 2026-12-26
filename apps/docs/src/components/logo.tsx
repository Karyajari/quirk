/** A particle that leapt off its orbit, which also draws a Q. Keep the shape in sync with `public/icon.svg`. */
export function LogoMark({ accent = 'var(--quirk-text-link)' }: { accent?: string }) {
  return (
    <>
      <path d="M11.5 19.5a8 8 0 1 1 8-8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="19.5" cy="19.5" r="2.9" fill={accent} />
    </>
  );
}

export function Logo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <LogoMark />
    </svg>
  );
}
