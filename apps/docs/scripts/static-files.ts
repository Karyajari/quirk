// Vite only prerenders the HTML pages. This writes everything else the site serves, so that it needs no server.
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const client = path.join(import.meta.dirname, '../dist/client');
const { default: server } = (await import(path.join(import.meta.dirname, '../dist/server/server.js'))) as { default: { fetch(request: Request): Promise<Response> } };

async function save(url: string, file = url, status = 200) {
  const response = await server.fetch(new Request(new URL(url, 'http://localhost')));
  if (response.status !== status) throw new Error(`${url} answered ${response.status} instead of ${status}`);
  const target = path.join(client, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, new Uint8Array(await response.arrayBuffer()));
}

const pages = globSync('**/*.html', { cwd: client }).map((file) => readFileSync(path.join(client, file), 'utf8'));
const images = pages.map((html) => /property="og:image" content="[^"]*?(\/og\/[^"]+)"/.exec(html)?.[1]);
if (images.includes(undefined)) throw new Error('A page has no share image');
const markdown = globSync('content/docs/**/*.mdx').map((file) => `/docs/${file.slice('content/docs/'.length).replace(/(\/?index)?\.mdx$/, '')}`.replace(/\/$/, '') + '.md');

const files = [...new Set(images as string[]), ...markdown, '/llms.txt', '/llms-full.txt', '/api/search'];
await Promise.all([...files.map((file) => save(file)), save('/404', '/404.html', 404)]);
console.log(`Wrote ${files.length + 1} static files`);
process.exit();
