import { Toolbar, ToolbarButton, ToolbarInput, ToolbarSeparator } from '@quirk-ui/react/toolbar';

export default function Example() {
  return (
    <Toolbar aria-label="Text format">
      <ToolbarButton>Bold</ToolbarButton>
      <ToolbarButton>Italic</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarInput aria-label="Font size" defaultValue="14" style={{ width: 64 }} />
    </Toolbar>
  );
}
