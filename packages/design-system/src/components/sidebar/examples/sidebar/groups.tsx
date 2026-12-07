/** A `Sidebar.GroupTitle` puts a heading over a group's items and names the group for screen readers; a `Sidebar.GroupAction` after it ends the same row. Collapsed, the rail cuts the heading short ("P…") and shows it whole on hover, and the action hides. */
import {
  RiAddLine,
  RiBarChartLine,
  RiDashboardLine,
  RiFileCopyLine,
  RiSecurePaymentLine,
  RiUser3Line,
} from '@remixicon/react';
import { IconButton, Sidebar } from '@wideset/react';

export default function SidebarGroups() {
  return (
    <div className="gap-ws-12 flex flex-wrap items-start justify-center">
      {[false, true].map((collapsed) => (
        <div
          key={String(collapsed)}
          className="rounded-ws-control-lg border-ws-static-base flex h-[20rem] overflow-hidden border"
        >
          <Sidebar defaultCollapsed={collapsed}>
            <Sidebar.Content>
              <nav aria-label="Main" className="gap-ws-2 flex flex-col">
                <Sidebar.Item href="#" icon={RiDashboardLine} label="Dashboard" active />
                <Sidebar.Item href="#" icon={RiUser3Line} label="Customers" />
                <Sidebar.Group>
                  <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
                  <Sidebar.GroupAction>
                    <IconButton
                      icon={RiAddLine}
                      variant="secondary"
                      preset="ghost"
                      size="xs"
                      aria-label="Add a product"
                    />
                  </Sidebar.GroupAction>
                  <Sidebar.Item href="#" icon={RiSecurePaymentLine} label="Payments" />
                  <Sidebar.Item href="#" icon={RiFileCopyLine} label="Billing" />
                  <Sidebar.Item href="#" icon={RiBarChartLine} label="Reporting" />
                </Sidebar.Group>
              </nav>
            </Sidebar.Content>
          </Sidebar>
        </div>
      ))}
    </div>
  );
}
