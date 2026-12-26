import { Button } from '@quirk-ui/react/button';
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubTrigger,
  MenuTrigger,
} from '@quirk-ui/react/menu';

export default function Example() {
  return (
    <Menu>
      <MenuTrigger render={<Button />}>Options</MenuTrigger>
      <MenuContent>
        <MenuItem shortcut="⌘R">Rename</MenuItem>
        <MenuLinkItem href="#">Open settings</MenuLinkItem>
        <MenuSub>
          <MenuSubTrigger>Move to</MenuSubTrigger>
          <MenuContent>
            <MenuItem>Archive</MenuItem>
            <MenuItem>Another team</MenuItem>
          </MenuContent>
        </MenuSub>
        <MenuSeparator />
        <MenuCheckboxItem defaultChecked>Show previews</MenuCheckboxItem>
        <MenuGroup label="Sort by">
          <MenuRadioGroup defaultValue="name">
            <MenuRadioItem value="name">Name</MenuRadioItem>
            <MenuRadioItem value="date">Date</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem variant="danger">Delete</MenuItem>
      </MenuContent>
    </Menu>
  );
}
