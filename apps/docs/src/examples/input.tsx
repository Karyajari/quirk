import { Input } from '@quirk-ui/react/input';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Input label="Email" type="email" placeholder="you@example.com" description="For receipts only." />
      <Input label="Name" defaultValue="quirk!" error="Use letters and numbers only." />
      <Input label="Plan" defaultValue="Free" disabled />
      <Input aria-label="Small" size="sm" placeholder="Small, without a label" />
    </div>
  );
}
