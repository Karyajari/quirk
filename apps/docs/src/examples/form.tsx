'use client';

import { Button } from '@quirk-ui/react/button';
import { Form } from '@quirk-ui/react/form';
import { Input } from '@quirk-ui/react/input';
import { Switch } from '@quirk-ui/react/switch';

export default function Example() {
  return (
    <Form style={{ width: 320 }} onFormSubmit={(values) => alert(JSON.stringify(values))}>
      <Input name="email" type="email" label="Email" required />
      <Input name="slug" label="Slug" description="Lowercase letters and dashes" pattern="[a-z\-]+" required />
      <Switch name="updates" label="Send me updates" />
      <Button type="submit" variant="primary">
        Create account
      </Button>
    </Form>
  );
}
