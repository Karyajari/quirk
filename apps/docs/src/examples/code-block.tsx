import { CodeBlock } from '@quirk-ui/react/code-block';

export default function Example() {
  return (
    <CodeBlock
      title="greet.ts"
      language="ts"
      style={{ width: '100%' }}
      code={`export function greet(name: string) {
  return \`Hello, \${name}!\`;
}`}
    />
  );
}
