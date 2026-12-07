/**
 * Collapsed keeps only the icons, and the trigger flips to Expand. Nothing is unmounted: an item's
 * label fades out and the rail clips it, so the icons stay where they were and each link keeps its
 * name. Content of your own does the same off the root's state, here the product name, which
 * shrinks to nothing and fades with `group-data-[state=collapsed]/sidebar:opacity-0`.
 */
import { RiDashboardLine, RiFolder3Line, RiUser3Line } from '@remixicon/react';
import { Sidebar } from '@wideset/react';

const NAV = [
  { label: 'Dashboard', Icon: RiDashboardLine },
  { label: 'Projects', Icon: RiFolder3Line },
  { label: 'Customers', Icon: RiUser3Line },
];

const nav = (
  <nav className="gap-ws-2 flex flex-col">
    {NAV.map(({ label, Icon }) => (
      <Sidebar.Item key={label} href="#" icon={Icon} label={label} active={label === 'Dashboard'} />
    ))}
  </nav>
);

export default function SidebarCollapsedMode() {
  return (
    <div className="gap-ws-12 flex flex-wrap items-start justify-center">
      {[false, true].map((collapsed) => (
        <div
          key={String(collapsed)}
          className="rounded-ws-control-lg border-ws-static-base flex h-[16rem] overflow-hidden border"
        >
          <Sidebar defaultCollapsed={collapsed}>
            <Sidebar.Header>
              <div className="flex items-center">
                <span className="typography-label-strong-sm text-ws-static-strong indent-ws-5 min-w-0 flex-1 truncate transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0">
                  Northwind
                </span>
              </div>
              <Sidebar.Trigger />
            </Sidebar.Header>
            <Sidebar.Content>{nav}</Sidebar.Content>
          </Sidebar>
        </div>
      ))}
    </div>
  );
}
