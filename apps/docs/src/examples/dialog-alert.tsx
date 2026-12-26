import { Button } from '@quirk-ui/react/button';
import { AlertDialog, DialogClose, DialogContent, DialogTrigger } from '@quirk-ui/react/dialog';

export default function Example() {
  return (
    <AlertDialog>
      <DialogTrigger render={<Button variant="secondary-destructive" />}>Delete project</DialogTrigger>
      <DialogContent
        size="sm"
        title="Delete this project?"
        description="Its deployments stop at once. You cannot undo this."
        closeLabel={null}
        footer={
          <>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <DialogClose render={<Button variant="destructive" />}>Delete</DialogClose>
          </>
        }
      />
    </AlertDialog>
  );
}
