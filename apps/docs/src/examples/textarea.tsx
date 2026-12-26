import { Textarea } from '@quirk-ui/react/textarea';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Textarea label="Message" placeholder="What changed?" />
      <Textarea label="Notes" autosize rows={2} defaultValue="This one grows as you type." />
    </div>
  );
}
