import type * as React from 'react';

import type { SidebarProps } from './Sidebar.types';
import { SidebarContent } from './SidebarContent';
import { SidebarFooter } from './SidebarFooter';
import { SidebarGroup } from './SidebarGroup';
import { SidebarGroupAction } from './SidebarGroupAction';
import { SidebarGroupTitle } from './SidebarGroupTitle';
import { SidebarHeader } from './SidebarHeader';
import { SidebarItem } from './SidebarItem';
import { SidebarRoot } from './SidebarRoot';
import { SidebarTrigger } from './SidebarTrigger';

type SidebarWithSubComponents = React.ForwardRefExoticComponent<
  SidebarProps & React.RefAttributes<HTMLDivElement>
> & {
  Header: typeof SidebarHeader;
  Content: typeof SidebarContent;
  Footer: typeof SidebarFooter;
  Group: typeof SidebarGroup;
  GroupTitle: typeof SidebarGroupTitle;
  GroupAction: typeof SidebarGroupAction;
  Item: typeof SidebarItem;
  Trigger: typeof SidebarTrigger;
};

const Sidebar = SidebarRoot as SidebarWithSubComponents;

Sidebar.displayName = 'Sidebar';
Sidebar.Header = SidebarHeader;
Sidebar.Content = SidebarContent;
Sidebar.Footer = SidebarFooter;
Sidebar.Group = SidebarGroup;
Sidebar.GroupTitle = SidebarGroupTitle;
Sidebar.GroupAction = SidebarGroupAction;
Sidebar.Item = SidebarItem;
Sidebar.Trigger = SidebarTrigger;

export { Sidebar };
