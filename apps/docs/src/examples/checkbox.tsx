import { Checkbox, CheckboxGroup } from '@quirk-ui/react/checkbox';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Checkbox label="Accept the terms" />
      <Checkbox label="Select all" indeterminate />
      <CheckboxGroup legend="Notifications" description="Choose what we send you." defaultValue={['security']}>
        <Checkbox value="security" label="Security" description="Sign-ins and password changes" />
        <Checkbox value="product" label="Product news" />
        <Checkbox value="billing" label="Billing" disabled />
      </CheckboxGroup>
    </div>
  );
}
