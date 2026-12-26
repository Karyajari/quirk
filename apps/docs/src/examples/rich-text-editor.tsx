import { RichTextEditor } from '@quirk-ui/react/rich-text-editor';

const defaultValue = `<h2>Release notes</h2>
<p>This version adds <strong>two components</strong> and fixes <a href="https://example.com">a few bugs</a>.</p>
<ul><li><p>Rich text editor</p></li><li><p>Code input</p></li></ul>`;

export default function Example() {
  return <RichTextEditor label="Notes" description="Shown on the release page." placeholder="What changed?" defaultValue={defaultValue} />;
}
