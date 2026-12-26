import { SidebarInset, SidebarProvider } from '@quirk-ui/react/sidebar';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { DocsBar, DocsSidebar } from '@/components/docs-sidebar';
import { navigationSections } from '@/lib/navigation';
import { source } from '@/lib/source';

const getSections = createServerFn().handler(() => navigationSections(source.getPageTree().children));

export const Route = createFileRoute('/docs')({
  loader: () => getSections(),
  // The same for every page.
  staleTime: Infinity,
  component: Layout,
});

function Layout() {
  return (
    <SidebarProvider>
      <DocsSidebar sections={Route.useLoaderData()} />
      <SidebarInset>
        <DocsBar />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
