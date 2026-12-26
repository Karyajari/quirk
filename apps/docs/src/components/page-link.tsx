import { Link } from '@tanstack/react-router';
import type { ComponentProps } from 'react';

/** Link to a page of the docs by its URL, such as `/docs/theming#dark-mode`. */
export function PageLink({ href, ...props }: { href: string } & Omit<ComponentProps<'a'>, 'href'>) {
  const [path = '', hash] = href.split('#');
  // It has a route of its own, and the router warns when a link takes the general one.
  if (path === '/docs/gallery') return <Link to="/docs/gallery" {...props} />;
  // Exact, or a link to /docs counts as the current page on every page below it.
  return <Link to="/docs/$" params={{ _splat: path.replace(/^\/docs\/?/, '') }} hash={hash} activeOptions={{ exact: true }} {...props} />;
}
