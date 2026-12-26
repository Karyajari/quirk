'use client';

import type { ReactNode } from 'react';
import { PortalContext } from './portal-container.js';

export interface PortalProviderProps {
  /** Element that popups inside this provider render into. */
  container: HTMLElement | null;
  children: ReactNode;
}

/**
 * Renders popups into `container` instead of `document.body`. Use it when a theme or `data-mode`
 * applies to part of the page, so popups opened there keep that styling.
 */
export function PortalProvider({ container, children }: PortalProviderProps) {
  return <PortalContext value={container}>{children}</PortalContext>;
}
