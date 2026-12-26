import { Button } from '@quirk-ui/react/button';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@quirk-ui/react/dialog';
import { Input } from '@quirk-ui/react/input';

export default function Example() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Rename project</DialogTrigger>
      <DialogContent
        size="sm"
        title="Rename project"
        description="Links to the old name keep working."
        footer={
          <>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <DialogClose render={<Button variant="primary" />}>Rename</DialogClose>
          </>
        }
      >
        <Input label="Name" defaultValue="quirk" />
      </DialogContent>
    </Dialog>
  );
}
