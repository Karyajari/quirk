// Installs the packed tarballs into real apps, ejects a component, builds, and checks the result in a browser.
import assert from 'node:assert/strict';
import { type ChildProcess, execFile, spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { promisify } from 'node:util';
import { checkSanity } from './sanity.ts';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '..');
// Outside the workspace globs, so installs resolve like a stranger's project.
const temp = path.join(root, 'fixtures/.tmp');
const playwright = createRequire(path.join(root, 'packages/react/package.json'))('playwright') as typeof import('../packages/react/node_modules/playwright');
// CI lists all three. WebKit is the engine of Safari and needs system packages on Linux.
const sanityBrowsers = (process.env.SANITY_BROWSERS ?? 'chromium').split(',') as ('chromium' | 'firefox' | 'webkit')[];

async function sh(cwd: string, command: string, ...args: string[]) {
  try {
    return await run(command, args, { cwd, maxBuffer: 1e8, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
  } catch (error) {
    const { stdout, stderr } = error as { stdout: string; stderr: string };
    throw new Error(`${command} ${args.join(' ')} failed in ${cwd}\n${stdout}\n${stderr}`, { cause: error });
  }
}

async function pack(name: 'react' | 'cli') {
  await sh(path.join(root, 'packages', name), 'pnpm', 'pack', '--out', path.join(temp, `${name}.tgz`));
}

async function prepare(name: 'next' | 'vite') {
  const app = path.join(temp, name);
  cpSync(path.join(root, 'fixtures', name), app, { recursive: true });
  if (name === 'vite') cpSync(path.join(root, 'apps/docs/src/examples'), path.join(app, 'src/examples'), { recursive: true });
  const manifest = JSON.parse(readFileSync(path.join(app, 'package.json'), 'utf8'));
  manifest.dependencies['@quirk-ui/react'] = `file:${temp}/react.tgz`;
  manifest.devDependencies['@quirk-ui/cli'] = `file:${temp}/cli.tgz`;
  writeFileSync(path.join(app, 'package.json'), JSON.stringify(manifest, null, 2));
  writeFileSync(path.join(app, 'pnpm-workspace.yaml'), 'packages: []\nallowBuilds:\n  sharp: false\n');
  await sh(app, 'pnpm', 'install', '--no-lockfile');
  const names = (await sh(app, 'pnpm', 'exec', 'quirk', 'eject')).stdout.trim().split('\n').filter((line) => /^[a-z-]+$/.test(line));
  await sh(app, 'pnpm', 'exec', 'quirk', 'eject', ...names, '--dir', 'components/quirk');
  mkdirSync(path.join(app, 'components'), { recursive: true });
  cpSync(path.join(root, 'fixtures/shared'), path.join(app, 'components'), { recursive: true });
  // Optional peers, so every ejected component typechecks.
  await sh(app, 'pnpm', 'add', '--no-lockfile', 'echarts@^6.1.0', 'shiki@^4.8.2', 'react-day-picker@^10.0.3', '@tiptap/react@^3.35.3', '@tiptap/pm@^3.35.3', '@tiptap/starter-kit@^3.35.3');
  await sh(app, 'pnpm', 'build');
  // After the build, because Next.js generates its type declarations there.
  await sh(app, 'pnpm', 'exec', 'tsc', '--noEmit', '-p', '.');
  return app;
}

async function waitFor(url: string, server: ChildProcess) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(`Server for ${url} exited with ${server.exitCode}`);
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Server for ${url} did not start`);
}

async function check(name: 'next' | 'vite', port: number) {
  const app = await prepare(name);
  const bin = path.join(app, 'node_modules', name, name === 'next' ? 'dist/bin/next' : 'bin/vite.js');
  const args = name === 'next' ? ['start', '-p', String(port)] : ['preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'];
  const server = spawn(process.execPath, [bin, ...args], { cwd: app, stdio: 'ignore' });
  const browser = await playwright.chromium.launch();
  try {
    const url = `http://127.0.0.1:${port}/`;
    await waitFor(url, server);
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(url, { waitUntil: 'networkidle' });

    const css = (id: string) =>
      page.locator(`#${id}`).evaluate((element) => {
        const s = getComputedStyle(element);
        return { height: s.height, paddingLeft: s.paddingLeft, color: s.color, background: s.backgroundColor, image: s.backgroundImage, shadow: s.boxShadow, opacity: s.opacity, cursor: s.cursor, radius: s.borderRadius, font: `${s.fontSize}/${s.lineHeight} ${s.fontWeight}` };
      });

    const gallery = (id: string) =>
      page.locator(`#${id}`).evaluate((section) => {
        const origin = section.getBoundingClientRect();
        return [...section.querySelectorAll('*')].map((element) => {
          const s = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          // Hidden form inputs are pinned to the page, so their position differs between the two copies.
          const place = box.width > 1 ? [Math.round(box.x - origin.x), Math.round(box.y - origin.y)] : [];
          return [element.tagName, ...place, Math.round(box.width), Math.round(box.height), s.color, s.backgroundColor, s.boxShadow, s.borderRadius, s.fontSize, s.fontWeight, s.opacity].join(' ');
        });
      });
    const npmGallery = await gallery('gallery-npm');
    assert.ok(npmGallery.length > 150, 'gallery rendered');
    assert.deepEqual(await gallery('gallery-ejected'), npmGallery, 'ejected components match npm');
    assert.equal(await page.locator('#gallery-ejected [role=group] button').first().evaluate((element) => getComputedStyle(element).borderTopRightRadius), '0px', 'ejected buttons join a packaged group');

    assert.deepEqual(await css('ejected'), await css('npm'), 'ejected button matches npm');
    assert.equal((await css('npm')).height, '36px', 'library styles are applied');
    assert.deepEqual(await css('ejected-secondary'), await css('npm-secondary'), 'ejected secondary matches npm');
    assert.equal((await css('sx')).paddingLeft, '40px', 'sx overrides library styles');
    assert.equal((await css('themed')).background, 'rgb(0, 128, 0)', 'createTheme reaches npm components');
    assert.equal((await css('ejected-themed')).background, 'rgb(0, 128, 0)', 'createTheme reaches ejected components');
    assert.equal((await css('css-var')).background, 'rgb(1, 2, 3)', 'plain CSS variables override tokens');
    const disabled = await css('disabled');
    assert.deepEqual([disabled.opacity, disabled.cursor], ['0.5', 'not-allowed'], 'app styles do not break disabled state');
    const light = (await css('npm-secondary')).background;
    // Nested regions need native light-dark(). Both fixtures set the browser targets that keep it.
    assert.notEqual((await css('dark')).background, light, 'data-mode switches colors in a nested region');
    assert.equal((await css('dark')).color, 'rgb(2, 2, 2)', 'data-mode switches the light-dark() of app styles in a nested region');

    if (name === 'vite') assert.equal((await css('alias')).color, 'rgb(3, 3, 3)', 'the plugin passes options to StyleX');

    for (const id of ['npm-secondary', 'ejected-secondary']) {
      const before = (await css(id)).background;
      await page.locator(`#${id}`).hover();
      assert.notEqual((await css(id)).background, before, `${id} has a hover state`);
    }
    await page.mouse.move(0, 0);
    const systemMode = await page.addStyleTag({ content: ':root { color-scheme: light dark }' });
    await page.emulateMedia({ colorScheme: 'dark' });
    assert.notEqual((await css('npm-secondary')).background, light, 'one CSS rule makes colors follow the system');
    await page.emulateMedia({ colorScheme: 'light' });
    await systemMode.evaluate((element) => element.parentNode?.removeChild(element));
    assert.equal((await css('npm-secondary')).background, light, 'the default is light again');
    await page.evaluate(() => (document.documentElement.dataset.mode = 'dark'));
    assert.notEqual((await css('npm-secondary')).background, light, 'data-mode switches colors on the root');
    assert.deepEqual(errors, [], 'no console errors');
    console.log(`✓ ${name}`);
    return app;
  } finally {
    await browser.close();
    server.kill();
  }
}

// The dev server handles dependencies differently from a build, so a page can work in one and be blank in the other.
async function checkDevServer(app: string, port: number) {
  const server = spawn(process.execPath, [path.join(app, 'node_modules/vite/bin/vite.js'), '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: app, stdio: 'ignore' });
  const browser = await playwright.chromium.launch();
  try {
    const url = `http://127.0.0.1:${port}/`;
    await waitFor(url, server);
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(url);
    // A module that fails to load leaves the page blank, so report its error instead of the timeout.
    await page.locator('#npm').waitFor({ timeout: 15_000 }).catch((error: Error) => assert.fail(`the page is blank in the dev server: ${errors.join('\n') || error.message}`));
    assert.equal(await page.locator('#npm').evaluate((element) => getComputedStyle(element).height), '36px', 'library styles are applied in the dev server');
    for (const name of ['', '/chart', '/code-block', '/code-input', '/rich-text-editor']) {
      const error = await page.evaluate((id) => import(id).then(() => null, String), `/@id/@quirk-ui/react${name}`);
      assert.equal(error, null, `@quirk-ui/react${name} loads in the dev server`);
    }
    assert.deepEqual(errors, [], 'no console errors in the dev server');
    console.log('✓ vite dev server');
    for (const name of sanityBrowsers) {
      const sanityBrowser = await playwright[name].launch();
      try {
        console.log(`✓ sanity check of ${await checkSanity(sanityBrowser, `${url}sanity.html`)} pages in ${name}`);
      } finally {
        await sanityBrowser.close();
      }
    }
  } finally {
    await browser.close();
    server.kill();
  }
}

rmSync(temp, { recursive: true, force: true });
mkdirSync(temp, { recursive: true });
await Promise.all([pack('react'), pack('cli')]);
const results = await Promise.allSettled([check('next', 4311), check('vite', 4312).then((app) => checkDevServer(app, 4313))]);
const failures = results.filter((result) => result.status === 'rejected');
for (const failure of failures) console.error(failure.reason);
process.exitCode = failures.length > 0 ? 1 : 0;
