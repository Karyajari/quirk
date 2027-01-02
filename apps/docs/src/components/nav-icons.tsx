import type { ReactNode } from 'react';

const icon = (paths: ReactNode) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {paths}
  </svg>
);

/** Icons of the sidebar, by the title of the page or group. */
export const navIcons: Record<string, ReactNode> = {
  Introduction: icon(<path d="M8 4.5C6.5 3.4 4.5 3 2 3v9.500c2.5 0 4.5.4 6 1.500 1.5-1.100 3.5-1.500 6-1.500V3c-2.500 0-4.500.4-6 1.500Zm0 0V14" />),
  Installation: icon(<path d="M8 2.500V10M5 7l3 3 3-3M2.500 10.500v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2" />),
  'Plain HTML': icon(<path d="M5 4.500 1.500 8 5 11.500M11 4.500 14.500 8 11 11.500M9.250 3l-2.500 10" />),
  Theming: icon(<path d="M8 2S3.500 6 3.500 9.500a4.500 4.500 0 0 0 9 0C12.500 6 8 2 8 2ZM8 11.500a2 2 0 0 1-2-2" />),
  'Customize with the CLI': icon(
    <>
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <path d="m4.750 6 2 2-2 2M8.500 10h2.750" />
    </>,
  ),
  Gallery: icon(
    <>
      <rect x="2" y="2.500" width="5" height="6.500" rx="1.250" />
      <rect x="2" y="11.500" width="5" height="2" rx="1" />
      <rect x="9.500" y="2.500" width="4.500" height="3" rx="1.250" />
      <rect x="9.500" y="8" width="4.500" height="5.500" rx="1.250" />
    </>,
  ),
  'Agent skills': icon(<path d="M8 2.250 9.500 6.500 13.750 8 9.500 9.500 8 13.750 6.500 9.500 2.250 8 6.500 6.500 8 2.250Z" />),
  Actions: icon(<path d="m3 3 4 10.500 1.750-4.750L13.500 7 3 3Z" />),
  Forms: icon(
    <>
      <rect x="2" y="4.500" width="12" height="7" rx="2" />
      <path d="M5 7v2" />
    </>,
  ),
  Overlays: icon(<path d="M8 2.250 14 5.500 8 8.750 2 5.500l6-3.250ZM2.500 9.500 8 12.500l5.500-3" />),
  Navigation: icon(
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="m10.500 5.500-1.500 3.500-3.500 1.500L7 7l3.500-1.500Z" />
    </>,
  ),
  Display: icon(
    <>
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <path d="M2 6.500h12M6.500 6.500V13" />
    </>,
  ),
  Utilities: icon(
    <>
      <path d="M2.500 5h6M12 5h1.500M2.500 11H4M7.500 11h6" />
      <circle cx="10.250" cy="5" r="1.750" />
      <circle cx="5.750" cy="11" r="1.750" />
    </>,
  ),
};
