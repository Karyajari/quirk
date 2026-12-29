import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brandAt } from './brand-hue.ts';
import { cursorPath } from './cursor-path.ts';
import { galleryItems } from './gallery.ts';
import { navigationSections } from './navigation.ts';
import { groupResults } from './search-results.ts';

test('search results are grouped by page and prop rows are readable', () => {
  const groups = groupResults([
    { type: 'page', id: '1', url: '/docs/components/combobox', content: 'Combobox', breadcrumbs: ['Docs', 'Components', 'Forms'] },
    { type: 'text', id: '2', url: '/docs/components/combobox#p', content: '| `value?` | `string \\| null` | The `selected` value. |\n| --- | --- | --- |' },
    { type: 'page', id: '3', url: '/docs/theming', content: 'Theming', breadcrumbs: ['Docs'] },
  ]);
  assert.deepEqual(groups, [
    {
      id: '1',
      label: 'Components / Forms',
      items: [
        { id: '1', url: '/docs/components/combobox', title: 'Combobox' },
        { id: '2', url: '/docs/components/combobox#p', title: 'value?', description: 'The selected value.' },
      ],
    },
    { id: '3', label: 'Guides', items: [{ id: '3', url: '/docs/theming', title: 'Theming' }] },
  ]);
});

test('a folder is a navigation section and its separators start groups', () => {
  const page = (name: string) => ({ type: 'page' as const, name, url: `/${name}` });
  assert.deepEqual(navigationSections([page('a'), { type: 'folder', name: 'Components', children: [{ type: 'separator', name: 'Forms' }, page('b')] }]), [
    { groups: [{ pages: [{ title: 'a', url: '/a' }] }] },
    { label: 'Components', groups: [{ label: 'Forms', pages: [{ title: 'b', url: '/b' }] }] },
  ]);
});

test('a folder without separators is a group between the top pages', () => {
  const page = (name: string) => ({ type: 'page' as const, name, url: `/${name}` });
  assert.deepEqual(navigationSections([page('a'), { type: 'folder', name: 'Skills', children: [page('b')] }, page('c')]), [
    { groups: [{ pages: [{ title: 'a', url: '/a' }] }, { label: 'Skills', pages: [{ title: 'b', url: '/b' }] }, { pages: [{ title: 'c', url: '/c' }] }] },
  ]);
});

test('every brand hue keeps text readable', () => {
  const luminance = (hex: string) => {
    const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255).map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const contrast = (one: string, two: string) => {
    const [dark = 0, light = 0] = [luminance(one), luminance(two)].sort((a, b) => a - b);
    return (light + 0.05) / (dark + 0.05);
  };
  for (let turn = 0; turn < 360; turn++) {
    const { brand, linkInDark } = brandAt(turn);
    // The label of a primary button, a link on the light page, and a link on a dark panel.
    assert.ok(contrast(brand, '#ecfdf5') >= 4.5, `button at ${turn}: ${brand}`);
    assert.ok(contrast(brand, '#fbfbfb') >= 4.5, `light link at ${turn}: ${brand}`);
    assert.ok(contrast(linkInDark, '#111111') >= 4.5, `dark link at ${turn}: ${linkInDark}`);
  }
});

test('a cursor path starts and ends exactly at its points and arcs in between', () => {
  const path = cursorPath({ x: 10, y: 20 }, { x: 110, y: 20 }, 0.1);
  assert.deepEqual([path[0], path.at(-1)], [{ x: 10, y: 20 }, { x: 110, y: 20 }]);
  const height = Math.max(...path.map(({ y }) => y - 20));
  assert.ok(height > 9 && height <= 10, `the arc is ${height} high`);
});

test('an example belongs to the page with the longest matching name', () => {
  const pages = ['input', 'input-group', 'date-picker'].map((slug) => ({ title: slug, url: `/docs/components/${slug}` }));
  const items = galleryItems([{ pages }], ['date-picker-range', 'input-group', 'date-picker', 'input']);
  assert.deepEqual(items.map(({ example, title, variant }) => [example, title, variant]), [
    ['input', 'input', ''],
    ['input-group', 'input-group', ''],
    ['date-picker', 'date-picker', ''],
    ['date-picker-range', 'date-picker', 'range'],
  ]);
});
