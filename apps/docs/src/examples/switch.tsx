import { Switch } from '@quirk-ui/react/switch';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Switch label="Auto deploy" description="Deploy each push to main" defaultChecked />
      <Switch label="Maintenance mode" variant="neutral" />
      <Switch label="Locked" disabled />
      <div style={{ display: 'flex', gap: 12 }}>
        <Switch aria-label="Small" size="sm" defaultChecked />
        <Switch aria-label="Base" defaultChecked />
        <Switch aria-label="Large" size="lg" defaultChecked />
      </div>
    </div>
  );
}
