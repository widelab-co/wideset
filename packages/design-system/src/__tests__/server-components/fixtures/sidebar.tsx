/** A section with content only for the collapsed sidebar: the parent drops it by its parts' type. */
import { Sidebar } from '@wideset/react';

export default function SidebarCollapsedOnly() {
  return (
    <Sidebar>
      <Sidebar.Section>
        <Sidebar.Collapsed>
          <Sidebar.Item href="#" label="Inbox" />
        </Sidebar.Collapsed>
      </Sidebar.Section>
      <Sidebar.Section>
        <Sidebar.Item href="#" label="Drafts" />
      </Sidebar.Section>
    </Sidebar>
  );
}
