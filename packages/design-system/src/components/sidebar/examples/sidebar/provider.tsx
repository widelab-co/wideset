/**
 * `SidebarProvider` holds the collapsed state above the sidebar, so a `Sidebar.Trigger` works
 * anywhere under it, here in the page's top bar, and `useSidebar()` gives any component the
 * state: `collapsed`, `setCollapsed` and `toggle`. Without a provider the sidebar keeps its own
 * state and the trigger goes in its header.
 */
import { RiDashboardLine, RiFolder3Line, RiUser3Line } from '@remixicon/react';
import { Sidebar, SidebarProvider, useSidebar } from '@wideset/react';

function Page() {
  const { collapsed } = useSidebar();

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="gap-ws-5 p-ws-5 border-ws-static-base flex items-center border-b">
        <Sidebar.Trigger />
        <span className="typography-label-strong-sm text-ws-static-strong">Dashboard</span>
      </div>
      <p className="typography-body-sm text-ws-static-subtle p-ws-9">
        The sidebar is {collapsed ? 'collapsed' : 'expanded'}.
      </p>
    </div>
  );
}

export default function SidebarWithProvider() {
  return (
    <div className="rounded-ws-control-lg border-ws-static-base bg-ws-static-foreground flex h-[16rem] w-[28rem] max-w-full overflow-hidden border">
      <SidebarProvider>
        <Sidebar>
          <Sidebar.Content>
            <nav aria-label="Main" className="gap-ws-2 flex flex-col">
              <Sidebar.Item href="#" icon={RiDashboardLine} label="Dashboard" active />
              <Sidebar.Item href="#" icon={RiFolder3Line} label="Projects" />
              <Sidebar.Item href="#" icon={RiUser3Line} label="Customers" />
            </nav>
          </Sidebar.Content>
        </Sidebar>
        <Page />
      </SidebarProvider>
    </div>
  );
}
