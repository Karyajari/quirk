import { Text } from '@quirk-ui/react/text';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <Text variant="heading1">Heading 1</Text>
      <Text variant="heading2">Heading 2</Text>
      <Text variant="heading3">Heading 3</Text>
      <Text>Body text for paragraphs.</Text>
      <Text variant="secondary" size="sm">
        Secondary text for details.
      </Text>
      <Text variant="success">Saved.</Text>
      <Text variant="error">Could not save.</Text>
      <Text variant="mono">deploy_7f3a</Text>
    </div>
  );
}
