import { Sidebar, SidebarCollapsed, SidebarItem, SidebarSection } from '@wideset/react';

export default function SidebarCollapsedOnly() {
  return (
    <Sidebar>
      <SidebarSection>
        <SidebarCollapsed>
          <SidebarItem href="#" label="Inbox" />
        </SidebarCollapsed>
      </SidebarSection>
      <SidebarSection>
        <SidebarItem href="#" label="Drafts" />
      </SidebarSection>
    </Sidebar>
  );
}
