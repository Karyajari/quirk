import { Loader } from '@quirk-ui/react/loader';

export default function Example() {
  return (
    <>
      <Loader size="sm" />
      <Loader />
      <Loader size="lg" aria-label="Loading projects" />
    </>
  );
}
