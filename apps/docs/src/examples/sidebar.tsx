'use client';

import { Breadcrumbs, BreadcrumbCurrent, BreadcrumbLink } from '@quirk-ui/react/breadcrumbs';
import { ArrowRightIcon, CopyIcon, InfoIcon, SearchIcon } from '@quirk-ui/react/icons';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSubmenu,
  SidebarTrigger,
} from '@quirk-ui/react/sidebar';

export default function Example() {
  return (
    // The fixed heights only fit the sidebar into this preview. By default it fills the screen.
    <SidebarProvider style={{ minHeight: 0, height: 440 }}>
      <Sidebar aria-label="Main" style={{ height: '100%' }}>
        <SidebarHeader>
          <strong style={{ paddingInline: 8 }}>Q</strong>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem href="#" icon={<SearchIcon />} active>
                Explore
              </SidebarMenuItem>
              <SidebarMenuItem href="#" icon={<ArrowRightIcon />} badge="3">
                Deployments
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup label="Workspace">
            <SidebarMenu>
              <SidebarSubmenu label="Projects" icon={<CopyIcon />} defaultOpen>
                <SidebarMenuItem href="#">Website</SidebarMenuItem>
                <SidebarMenuItem href="#">Mobile app</SidebarMenuItem>
              </SidebarSubmenu>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu style={{ width: '100%' }}>
            <SidebarMenuItem icon={<InfoIcon />}>Help</SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset style={{ display: 'flex', alignItems: 'start', gap: 8, padding: 12 }}>
        <SidebarTrigger />
        <Breadcrumbs style={{ marginBlock: 6 }}>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
          <BreadcrumbCurrent>Explore</BreadcrumbCurrent>
        </Breadcrumbs>
      </SidebarInset>
    </SidebarProvider>
  );
}
