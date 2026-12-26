import { SensitiveInput } from '@quirk-ui/react/sensitive-input';

export default function Example() {
  return (
    <div style={{ width: 320 }}>
      <SensitiveInput label="API token" defaultValue="not-a-real-token" />
    </div>
  );
}
