import { CodeInput } from '@quirk-ui/react/code-input';

const defaultValue = `export default {
  async fetch(request) {
    // Say hello by name.
    const name = new URL(request.url).searchParams.get('name') ?? 'world';
    return new Response(\`Hello, \${name}!\`);
  },
};`;

export default function Example() {
  return <CodeInput label="Worker" description="Runs on every request." language="ts" lineNumbers defaultValue={defaultValue} style={{ maxHeight: 320 }} />;
}
