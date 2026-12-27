// Uses the library in a browser like a person would: every example of the docs, a small app, and a form with every control.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import type { Browser, Page } from '../packages/react/node_modules/playwright';

const axe = readFileSync(createRequire(path.resolve(import.meta.dirname, '../packages/react/package.json')).resolve('axe-core/axe.min.js'), 'utf8');
const popups = '[role=menu], [role=listbox], [role=dialog], [role=alertdialog]';

async function open(browser: Browser, url: string, problems: string[]) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  page.setDefaultTimeout(15_000);
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  // Firefox also logs notes of its own, which start with [JavaScript Warning.
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && !message.text().startsWith('[JavaScript Warning') && problems.push(`console: ${message.text()}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.locator('#root > *').first().waitFor({ state: 'attached' });
  return page;
}

/** Waits for transitions to end. Colors are off while something fades. */
const settle = (page: Page) =>
  page.waitForFunction(() => document.querySelector('[data-starting-style], [data-ending-style]') === null && !document.getAnimations().some((animation) => animation instanceof CSSTransition));

async function audit(page: Page) {
  await settle(page);
  await page.evaluate(axe);
  return page.evaluate(async () => {
    const { violations } = await (window as unknown as { axe: typeof import('../packages/react/node_modules/axe-core') }).axe.run(
      // Base UI's focus guards are hidden and focusable on purpose.
      { exclude: [['[data-base-ui-focus-guard]']] },
      // These rules judge a whole page, and an example is only a part of one.
      { rules: Object.fromEntries(['region', 'heading-order', 'landmark-one-main', 'page-has-heading-one'].map((rule) => [rule, { enabled: false }])) },
    );
    return violations.map(({ id, nodes }) => `axe ${id}: ${nodes.map((node) => `${node.html} ${node.failureSummary}`).join(' | ')}`);
  });
}

/** Checks one page in light and dark, with each popup open, and on a phone. */
async function sweep(page: Page, problems: string[]) {
  const report = (where: string, found: string[]) => problems.push(...found.map((problem) => `${where}: ${problem}`));
  report('light', await audit(page));

  const triggers = page.locator('#root').locator('[aria-haspopup]:not([tabindex="-1"]):not(:disabled), input[role=combobox]:not(:disabled)');
  for (let index = 0; index < (await triggers.count()); index++) {
    const trigger = triggers.nth(index);
    const popup = page.locator(popups).filter({ visible: true });
    await trigger.click();
    // An autocomplete opens when you type.
    if ((await trigger.getAttribute('aria-autocomplete')) && (await popup.count()) === 0) await trigger.press('d');
    await popup.first().waitFor().catch(() => problems.push(`popup ${index} does not open`));
    report(`popup ${index}`, await audit(page));
    await page.keyboard.press('Escape');
    await popup.first().waitFor({ state: 'hidden' }).catch(() => problems.push(`popup ${index} does not close with Escape`));
    await page.waitForFunction(() => document.activeElement?.closest('#root'), undefined, { timeout: 3000 }).catch(() => problems.push(`popup ${index} loses the focus after Escape`));
  }

  await page.evaluate(() => (document.documentElement.dataset.mode = 'dark'));
  report('dark', await audit(page));
  await page.setViewportSize({ width: 375, height: 800 });
  // A chart resizes a moment after the page does.
  await page.waitForFunction(() => document.documentElement.scrollWidth <= 375, undefined, { timeout: 3000 }).catch(() => problems.push('the page scrolls sideways on a 375px screen'));
}

async function clickSampleApp(page: Page) {
  const cell = (name: string) => page.getByRole('cell', { name, exact: true });
  const create = page.getByRole('button', { name: 'New project' });
  assert.equal(await create.evaluate((element) => getComputedStyle(element).paddingLeft), '32px', 'sx overrides library styles');

  await page.getByRole('button', { name: /next/i }).click();
  await cell('project-6').waitFor();
  await page.getByRole('tab', { name: 'Projects' }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.locator('canvas').first().waitFor();
  await page.getByRole('tab', { name: 'Projects' }).click();

  await create.click();
  const dialog = page.getByRole('dialog', { name: 'Create a project' });
  const submit = dialog.getByRole('button', { name: 'Create', exact: true });
  await submit.click();
  await dialog.locator('[aria-invalid=true]').nth(1).waitFor();
  await dialog.getByLabel('Name').fill('Bad Name');
  await submit.click();
  assert.ok(await dialog.isVisible(), 'a name that does not match the pattern is rejected');
  await dialog.getByLabel('Name').fill('my-app');
  await dialog.getByRole('combobox', { name: 'Region' }).click();
  await page.getByRole('option', { name: 'Tokyo' }).click();
  await dialog.getByRole('combobox', { name: 'Framework' }).fill('vi');
  await page.getByRole('option', { name: 'Vite' }).click();
  await submit.click();
  await dialog.waitFor({ state: 'hidden' });
  await page.getByRole('row', { name: /my-app.*Tokyo/ }).waitFor();
  await page.getByText('my-app created').first().waitFor();
  await page.waitForFunction(() => document.activeElement?.textContent === 'New project');

  const remove = async () => {
    await page.getByRole('button', { name: 'Actions for project-1', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').waitFor();
    await settle(page);
  };
  await remove();
  await page.mouse.click(5, 5);
  await settle(page);
  assert.ok(await page.getByRole('alertdialog').isVisible(), 'a click outside does not close an alert dialog');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('alertdialog').waitFor({ state: 'hidden' });
  await cell('project-1').waitFor();
  await remove();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await cell('project-1').waitFor({ state: 'detached' });
}

async function fillSampleForm(page: Page) {
  const send = page.getByRole('button', { name: 'Send' });
  const output = page.locator('#submitted');
  await page.getByText('Pick a topic').waitFor();
  await page.getByText('Too loud').waitFor();
  await send.click();
  await page.locator('[aria-invalid=true]').first().waitFor();
  assert.equal(await output.textContent(), '', 'empty required controls block the form');

  await page.getByRole('combobox', { name: 'Region' }).click();
  await page.getByRole('option', { name: 'Jakarta' }).click();
  await page.getByRole('textbox', { name: 'Bio' }).fill('hi');
  await page.getByRole('textbox', { name: 'Code' }).fill('x=1');
  await page.getByRole('textbox', { name: 'Text', exact: true }).fill('rich');
  await page.getByRole('checkbox', { name: 'Accept the terms' }).click();
  await page.getByRole('switch', { name: 'Alerts' }).click();
  await page.getByRole('checkbox', { name: 'News' }).click();
  await page.getByRole('radio', { name: 'Pro' }).click();
  await page.getByRole('slider', { name: 'Volume' }).focus();
  await page.keyboard.press('ArrowRight');
  await send.click();
  await output.filter({ hasText: '{' }).waitFor();
  assert.deepEqual(
    JSON.parse((await output.textContent())!),
    { region: 'cgk', bio: 'hi', hosts: ['a.id', 'b.id'], code: 'x=1', text: '<p>rich</p>', terms: true, alerts: true, topics: ['news'], plan: 'pro', volume: 41, search: 'q' },
    'the form submits the value of every control',
  );
}

export async function checkSanity(browser: Browser, url: string) {
  const failures: string[] = [];
  const visit = async (name: string, address: string, run: (page: Page, problems: string[]) => Promise<void>) => {
    const problems: string[] = [];
    const page = await open(browser, address, problems).catch((error: Error) => void problems.push(error.message));
    if (page) {
      await run(page, problems).catch((error: Error) => problems.push(error.message));
      await page.close();
    }
    failures.push(...problems.map((problem) => `${name}: ${problem}`));
  };

  let pages: string[] = [];
  await visit('index', url, async (page) => {
    pages = await page.locator('li').allTextContents();
  });
  assert.deepEqual(failures, [], 'every page loads');
  assert.ok(pages.length > 50, `found the examples of the docs, got ${pages.length} pages`);

  const address = (page: string) => `${url}?page=${page}`;
  const queue = [
    () => visit('click through sample-app', address('./pages/sample-app.tsx'), clickSampleApp),
    () => visit('fill in sample-form', address('./pages/sample-form.tsx'), fillSampleForm),
    ...pages.map((page) => () => visit(page, address(page), sweep)),
  ];
  await Promise.all(Array.from({ length: Math.min(6, availableParallelism()) }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await job();
  }));
  assert.equal(failures.length, 0, `the sanity check found problems:\n${failures.join('\n')}`);
  return pages.length;
}
