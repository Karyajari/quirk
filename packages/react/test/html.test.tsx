import { Badge } from '@quirk-ui/react/badge';
import { Banner } from '@quirk-ui/react/banner';
import { Button } from '@quirk-ui/react/button';
import { Checkbox } from '@quirk-ui/react/checkbox';
import { Input } from '@quirk-ui/react/input';
import { RadioGroup, Radio } from '@quirk-ui/react/radio';
import { Switch } from '@quirk-ui/react/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@quirk-ui/react/table';
import { Text } from '@quirk-ui/react/text';
import { Textarea } from '@quirk-ui/react/textarea';
import type { ReactNode } from 'react';
import { afterEach, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import guide from '../../../apps/docs/content/docs/html.mdx?raw';
import css from '../../css/dist/quirk.css?inline';
import { expectAccessible } from './axe.js';

afterEach(() => document.querySelectorAll('iframe, [data-quirk-html]').forEach((element) => element.remove()));

/** A page of its own, because quirk.css would restyle the React components too. */
function htmlPage(body: string) {
  const frame = document.createElement('iframe');
  document.body.append(frame);
  const page = frame.contentDocument!;
  page.documentElement.dataset.mode = 'light';
  page.head.innerHTML = `<style>${css}</style>`;
  page.body.innerHTML = body;
  return page;
}

const textProperties = ['color', 'font-size', 'font-weight', 'text-align', 'white-space'];
const sides = ['padding-top', 'padding-bottom', 'padding-left', 'padding-right', 'border-top-width', 'border-bottom-width', 'border-top-left-radius'];
const properties = ['background-color', 'background-image', 'box-shadow', 'opacity', ...sides];

const look = (element: Element) => {
  const style = element.ownerDocument.defaultView!.getComputedStyle(element);
  const hasText = !element.matches('[type=checkbox], [type=radio], [role=checkbox], [role=radio], [role=switch]');
  // The outer height, because the two do not always use the same box-sizing.
  return { ...Object.fromEntries([...properties, ...(hasText ? textProperties : [])].map((property) => [property, style.getPropertyValue(property)])), height: element.getBoundingClientRect().height };
};

const table = (
  <Table>
    <TableHeader><tr><TableHead>A</TableHead></tr></TableHeader>
    <TableBody>
      <TableRow><TableCell>1</TableCell></TableRow>
      <TableRow><TableCell>2</TableCell></TableRow>
    </TableBody>
  </Table>
);
const htmlTable = '<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr><tr><td>2</td></tr></tbody></table>';

interface Pair {
  name: string;
  component: ReactNode;
  /** The same thing in plain HTML. */
  html: string;
  /** Finds the element to compare in the component, and in the HTML too unless `htmlSelector` is set. */
  selector: string;
  htmlSelector?: string;
}

const pairs: Pair[] = [
  { name: 'button', component: <Button>A</Button>, html: '<button>A</button>', selector: 'button' },
  ...(['primary', 'outline', 'ghost', 'destructive'] as const).map((variant) => ({ name: `${variant} button`, component: <Button variant={variant}>A</Button>, html: `<button class="${variant}">A</button>`, selector: 'button' })),
  ...(['sm', 'lg'] as const).map((size) => ({ name: `${size} button`, component: <Button size={size}>A</Button>, html: `<button class="${size}">A</button>`, selector: 'button' })),
  { name: 'disabled button', component: <Button disabled>A</Button>, html: '<button disabled>A</button>', selector: 'button' },
  { name: 'input', component: <Input aria-label="A" />, html: '<input>', selector: 'input' },
  { name: 'small input', component: <Input aria-label="A" size="sm" />, html: '<input class="sm">', selector: 'input' },
  { name: 'invalid input', component: <Input label="A" error="B" />, html: '<input aria-invalid="true">', selector: 'input' },
  { name: 'error text', component: <Input label="A" error="B" />, html: '<div class="field"><input aria-invalid="true"><small>B</small></div>', selector: 'input ~ *' },
  { name: 'textarea', component: <Textarea aria-label="A" rows={3} />, html: '<textarea rows="3"></textarea>', selector: 'textarea' },
  { name: 'checkbox', component: <Checkbox label="A" />, html: '<label><input type="checkbox"> A</label>', selector: '[role=checkbox]', htmlSelector: 'input' },
  { name: 'checked checkbox', component: <Checkbox label="A" defaultChecked />, html: '<label><input type="checkbox" checked> A</label>', selector: '[role=checkbox]', htmlSelector: 'input' },
  {
    name: 'checked radio button',
    component: <RadioGroup legend="A" defaultValue="a"><Radio value="a" label="A" /></RadioGroup>,
    html: '<label><input type="radio" checked> A</label>',
    selector: '[role=radio]',
    htmlSelector: 'input',
  },
  { name: 'switch', component: <Switch label="A" />, html: '<label><input type="checkbox" role="switch"> A</label>', selector: '[role=switch]' },
  { name: 'checked switch', component: <Switch label="A" defaultChecked />, html: '<label><input type="checkbox" role="switch" checked> A</label>', selector: '[role=switch]' },
  { name: 'badge', component: <Badge>A</Badge>, html: '<span class="badge">A</span>', selector: 'span' },
  ...(['secondary', 'outline', 'info', 'success', 'warning', 'error'] as const).map((variant) => ({ name: `${variant} badge`, component: <Badge variant={variant}>A</Badge>, html: `<span class="badge ${variant}">A</span>`, selector: 'span' })),
  ...(['info', 'warning', 'error', 'neutral'] as const).map((variant) => ({ name: `${variant} banner`, component: <Banner variant={variant} icon={null}>A</Banner>, html: `<div class="banner ${variant}">A</div>`, selector: 'div' })),
  { name: 'table header', component: table, html: htmlTable, selector: 'th' },
  { name: 'table cell', component: table, html: htmlTable, selector: 'td' },
  { name: 'odd table row', component: table, html: htmlTable, selector: 'tbody tr' },
  { name: 'even table row', component: table, html: htmlTable, selector: 'tbody tr:last-child' },
  ...([1, 2, 3] as const).map((level) => ({ name: `heading ${level}`, component: <Text variant={`heading${level}`}>A</Text>, html: `<h${level}>A</h${level}>`, selector: `h${level}` })),
];

test.each(pairs)('$name looks the same as the component', async ({ component, html, selector, htmlSelector = selector }) => {
  const screen = await render(component);
  // Elements that set no font size or colour inherit them from the page.
  Object.assign(screen.container.style, { font: '400 14px / 1.5 system-ui, sans-serif', color: 'var(--quirk-text)' });
  const original = screen.container.querySelector(selector)!;
  expect(look(htmlPage(html).querySelector(htmlSelector)!)).toEqual(look(original));
});

test.each([
  ['type="checkbox"', '12px', true],
  ['type="radio"', '8px', false],
  ['type="checkbox" role="switch"', '18px', false],
])('a checked <input %s> shows its own mark', (attributes, size, isMasked) => {
  const input = htmlPage(`<label><input ${attributes} checked> A</label>`).querySelector('input')!;
  const mark = input.ownerDocument.defaultView!.getComputedStyle(input, '::before');
  expect([mark.width, mark.height, mark.maskImage !== 'none']).toEqual([size, size, isMasked]);
});

test.each(['<label>A <input></label>', '<p>A</p>', '<fieldset></fieldset>'])('a button keeps its distance from %s', (block) => {
  const button = htmlPage(`<form>${block}<button>B</button></form>`).querySelector('button')!;
  expect(button.getBoundingClientRect().top - button.previousElementSibling!.getBoundingClientRect().bottom).toBeCloseTo(16);
});

test('a card rounds its body next to a header, a footer and a table', () => {
  const page = htmlPage(`<div class="card"><header>A</header><p>B</p><footer>C</footer></div><div class="card"><header>A</header>${htmlTable}</div>`);
  const style = (selector: string, pseudo?: string) => page.defaultView!.getComputedStyle(page.querySelector(selector)!, pseudo);
  expect(style('header', '::after').borderRadius).toBe('6px 6px 0px 0px');
  expect(style('footer', '::before').borderRadius).toBe('0px 0px 6px 6px');
  expect(style('table').borderRadius).toBe('8px');
  expect(style('.card:has(table) header', '::after').content).toBe('none');
});

test.each(['light', 'dark'])('the examples in the guide are accessible in %s mode', async (mode) => {
  const style = document.createElement('style');
  style.dataset.quirkHtml = '';
  style.textContent = css;
  document.head.append(style);
  const page = document.createElement('div');
  page.dataset.quirkHtml = '';
  page.dataset.mode = mode;
  // Two of the blocks only show a tag of the page itself.
  const examples = Array.from(guide.matchAll(/```html.*\n([\s\S]*?)```/g), (match) => match[1]!).filter((example) => !/^<(html|style)/.test(example));
  expect(examples.length).toBeGreaterThan(5);
  page.innerHTML = examples.map((example) => /<body>([\s\S]*)<\/body>/.exec(example)?.[1] ?? example).join('');
  document.body.append(page);
  await expectAccessible(page);
  page.querySelector('dialog')!.showModal();
  await expectAccessible(page.querySelector('dialog')!);
});
