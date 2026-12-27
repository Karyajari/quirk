import { Button, Checkbox, CheckboxGroup, Form, Input, Radio, RadioGroup, Select, Slider, Switch, TagInput, Textarea } from '@quirk-ui/react';
import { CodeInput } from '@quirk-ui/react/code-input';
import { RichTextEditor } from '@quirk-ui/react/rich-text-editor';
import { useState } from 'react';

const regions = [{ value: 'cgk', label: 'Jakarta' }];
const errors = { topics: 'Pick a topic', volume: 'Too loud' };

/** Every kind of form control in one form. fixtures/sanity.ts fills it in and compares the submitted values. */
export default function SampleForm() {
  const [submitted, setSubmitted] = useState('');
  return (
    <Form style={{ maxWidth: 420, padding: 24 }} errors={errors} onFormSubmit={(values) => setSubmitted(JSON.stringify(values))}>
      <Select name="region" label="Region" items={regions} required />
      <Textarea name="bio" label="Bio" required />
      <TagInput name="hosts" label="Hosts" defaultValue={['a.id', 'b.id']} />
      <CodeInput name="code" label="Code" required />
      <RichTextEditor name="text" label="Text" required />
      <Checkbox name="terms" label="Accept the terms" required />
      <Switch name="alerts" label="Alerts" required />
      <CheckboxGroup name="topics" legend="Topics">
        <Checkbox value="news" label="News" />
      </CheckboxGroup>
      <RadioGroup name="plan" legend="Plan" required>
        <Radio value="free" label="Free" />
        <Radio value="pro" label="Pro" />
      </RadioGroup>
      <Slider name="volume" label="Volume" defaultValue={40} />
      <Input name="search" aria-label="Search" defaultValue="q" />
      <Button type="submit">Send</Button>
      <output id="submitted">{submitted}</output>
    </Form>
  );
}
