import '@quirk-ui/react/styles.css';
import './app.css';
import { type ComponentType, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// fixtures/run.ts copies the examples of the docs into src/examples.
const pages = import.meta.glob<{ default: ComponentType }>('./{examples,pages}/*.tsx');
const root = createRoot(document.getElementById('root')!);
const load = pages[new URLSearchParams(location.search).get('page') ?? ''];

if (load) {
  const { default: Page } = await load();
  root.render(<StrictMode><Page /></StrictMode>);
} else {
  // Loads everything once, so the dev server finds all dependencies here and does not reload a page in the middle of a check.
  await Promise.all(Object.values(pages).map((loadPage) => loadPage()));
  root.render(<ul>{Object.keys(pages).map((page) => <li key={page}><a href={`?page=${page}`}>{page}</a></li>)}</ul>);
}
