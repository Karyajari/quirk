'use client';

import { Button } from '@quirk-ui/react/button';
import { ToastProvider, useToast } from '@quirk-ui/react/toast';

function Buttons() {
  const toast = useToast();
  return (
    <>
      <Button onClick={() => toast.add({ title: 'Link copied' })}>Default</Button>
      <Button onClick={() => toast.add({ type: 'success', title: 'Project saved', description: 'Everyone sees the new version.' })}>Success</Button>
      <Button onClick={() => toast.add({ type: 'error', title: 'Deploy failed', description: 'The build ran out of memory.', actionProps: { children: 'Retry' } })}>
        With action
      </Button>
      <Button
        onClick={() =>
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
            loading: 'Deploying…',
            success: 'Deployed',
            error: 'Deploy failed',
          })
        }
      >
        Promise
      </Button>
    </>
  );
}

export default function Example() {
  return (
    <ToastProvider>
      <Buttons />
    </ToastProvider>
  );
}
