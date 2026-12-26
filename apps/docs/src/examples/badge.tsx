import { Badge } from '@quirk-ui/react/badge';

export default function Example() {
  return (
    <>
      <Badge>Primary</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="error">Error</Badge>
      <Badge variant="beta">Beta</Badge>
      <Badge dot variant="success">
        Live
      </Badge>
      <Badge variant="purple">Purple</Badge>
      <Badge variant="teal">Teal</Badge>
      <Badge variant="orange">Orange</Badge>
    </>
  );
}
