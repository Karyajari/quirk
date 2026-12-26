import { useSyncExternalStore } from 'react';

const KEY = 'package-manager';
const DEFAULT = 'npm';
const listeners = new Set<() => void>();
// Kept here too, for browsers that block storage.
let chosen: string | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read() {
  try {
    chosen ??= localStorage.getItem(KEY) ?? undefined;
  } catch {}
  return chosen ?? DEFAULT;
}

function choose(manager: string) {
  chosen = manager;
  try {
    localStorage.setItem(KEY, manager);
  } catch {}
  for (const listener of listeners) listener();
}

/** The package manager that every install command shows. The choice is kept between visits. */
export const usePackageManager = () => [useSyncExternalStore(subscribe, read, () => DEFAULT), choose] as const;
