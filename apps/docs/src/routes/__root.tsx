import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { useEffect } from 'react';
import { socialMeta } from '@/lib/social';
import appCss from '../app.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ...socialMeta({ title: 'Quirk UI', description: 'Typed React components styled with StyleX. Install them from npm or eject their source.' }),
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
      { rel: 'stylesheet', href: appCss },
      // The build adds the StyleX rules to the stylesheet above. The dev server has them here.
      ...(import.meta.env.DEV ? [{ rel: 'stylesheet', href: '/virtual:stylex.css' }] : []),
    ],
  }),
  component: Root,
});

function Root() {
  useEffect(() => {
    if (import.meta.env.DEV) void import('virtual:stylex:runtime');
  }, []);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider attribute="data-mode" disableTransitionOnChange>
          <Outlet />
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
