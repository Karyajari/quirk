import '@quirk-ui/react/styles.css';
import './app.css';
import { RichTextEditor } from '@quirk-ui/react/rich-text-editor';
import { createRoot } from 'react-dom/client';
import { Demo } from '../components/demo';

createRoot(document.getElementById('root')!).render(
  <>
    <Demo />
    {/* Tiptap breaks when the dev server loads two copies of it, and that only shows once an editor renders. */}
    <RichTextEditor aria-label="Editor" />
  </>,
);
