import '@quirk-ui/react/styles.css';
import './app.css';
import { RichTextEditor } from '@quirk-ui/react/rich-text-editor';
import * as stylex from '@stylexjs/stylex';
import { createRoot } from 'react-dom/client';
import { Demo } from '../components/demo';
import { brand } from '@/brand.stylex';

// StyleX only finds the variables behind "@/" when vite.config.ts passes it the alias.
const styles = stylex.create({ alias: { color: brand.text } });

createRoot(document.getElementById('root')!).render(
  <>
    <Demo />
    <p id="alias" {...stylex.props(styles.alias)}>Alias</p>
    {/* Tiptap breaks when the dev server loads two copies of it, and that only shows once an editor renders. */}
    <RichTextEditor aria-label="Editor" />
  </>,
);
