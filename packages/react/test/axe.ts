import axe from 'axe-core';
import { expect } from 'vitest';

/** Fails with a readable list when axe finds violations. */
export async function expectAccessible(target: Element, ignoredRules: string[] = []) {
  const { violations } = await axe.run(target, { rules: Object.fromEntries(['region', ...ignoredRules].map((rule) => [rule, { enabled: false }])) });
  expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => `${node.html} ${node.failureSummary}`).join(' | ')}`)).toEqual([]);
}
