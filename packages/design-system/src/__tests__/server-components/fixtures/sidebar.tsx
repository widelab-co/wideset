import { Sidebar, SidebarCollapsed, SidebarItem, SidebarSection } from '@wideset/react';

export default function SidebarCollapsedOnly() {
  return (
    <Sidebar>
      <SidebarCollapsed>
        <SidebarSection>
          <SidebarItem href="#" label="Inbox" />
        </SidebarSection>
      </SidebarCollapsed>
      <SidebarSection>
        <SidebarItem href="#" label="Drafts" />
      </SidebarSection>
    </Sidebar>
  );
}
