import axe from 'axe-core';
import { expect } from 'vitest';

/** Fails with a readable list when axe finds violations. */
export async function expectAccessible(target: Element, ignoredRules: string[] = []) {
  // A popup that is still fading in has too little contrast. Endless animations, such as a loader, are not transitions.
  await expect.poll(() => document.querySelector('[data-starting-style]') === null && !document.getAnimations().some((animation) => animation instanceof CSSTransition)).toBe(true);
  const { violations } = await axe.run(target, { rules: Object.fromEntries(['region', ...ignoredRules].map((rule) => [rule, { enabled: false }])) });
  expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => `${node.html} ${node.failureSummary}`).join(' | ')}`)).toEqual([]);
}
