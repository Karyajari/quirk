'use client';

import { TagInput } from '@quirk-ui/react/tag-input';

export default function Example() {
  return (
    <div style={{ width: 360 }}>
      <TagInput
        label="Allowed domains"
        description="Press Enter or paste a list."
        defaultValue={['example.com']}
        validate={(tag) => (tag.includes('.') ? undefined : `"${tag}" is not a domain.`)}
      />
    </div>
  );
}
