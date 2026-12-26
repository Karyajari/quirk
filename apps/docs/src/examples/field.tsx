import { Field } from '@quirk-ui/react/field';
import { Textarea } from '@quirk-ui/react/textarea';

export default function Example() {
  return (
    <div style={{ width: 320 }}>
      <Field label="Notes" description="Only your team sees these.">
        <Textarea />
      </Field>
    </div>
  );
}
