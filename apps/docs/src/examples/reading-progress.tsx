import { ReadingProgress } from '@quirk-ui/react/reading-progress';
import { Text } from '@quirk-ui/react/text';

export default function Example() {
  return (
    <div role="region" aria-label="Article" tabIndex={0} style={{ width: 360, height: 240, overflowY: 'auto', border: '1px solid var(--quirk-line)', borderRadius: 8 }}>
      <div style={{ position: 'sticky', top: 0, padding: '12px 16px', borderBottom: '1px solid var(--quirk-line)', background: 'var(--quirk-base)' }}>
        <Text bold>Scroll this article</Text>
        <ReadingProgress />
      </div>
      <div style={{ display: 'grid', gap: 16, padding: 16 }}>
        {Array.from({ length: 6 }, (_, index) => (
          <Text key={index} variant="secondary">
            The line follows the closest container that scrolls. Here that is this box, and in the bar of a page it is the page itself.
          </Text>
        ))}
      </div>
    </div>
  );
}
