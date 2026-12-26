import { BreadcrumbCurrent, BreadcrumbLink, Breadcrumbs } from '@quirk-ui/react/breadcrumbs';

export default function Example() {
  return (
    <Breadcrumbs>
      <BreadcrumbLink href="#">Home</BreadcrumbLink>
      <BreadcrumbLink href="#">Projects</BreadcrumbLink>
      <BreadcrumbCurrent>Settings</BreadcrumbCurrent>
    </Breadcrumbs>
  );
}
