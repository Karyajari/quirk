import { createContext, useContext } from 'react';

/** Set by `PortalProvider`. Has its own file so ejected and packaged components share it. */
export const PortalContext = createContext<HTMLElement | null>(null);

export function usePortalContainer(): HTMLElement | undefined {
  return useContext(PortalContext) ?? undefined;
}
