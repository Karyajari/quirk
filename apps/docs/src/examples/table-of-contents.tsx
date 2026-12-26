import { TableOfContents, TableOfContentsItem } from '@quirk-ui/react/table-of-contents';

export default function Example() {
  return (
    <TableOfContents title="On this page">
      <TableOfContentsItem href="#">Install</TableOfContentsItem>
      <TableOfContentsItem href="#" active>
        Theming
      </TableOfContentsItem>
      <TableOfContentsItem href="#" depth={2}>
        Dark mode
      </TableOfContentsItem>
      <TableOfContentsItem href="#">Upgrade</TableOfContentsItem>
    </TableOfContents>
  );
}
