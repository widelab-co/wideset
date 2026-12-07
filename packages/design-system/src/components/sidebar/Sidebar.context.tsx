import * as React from 'react';

import type { SidebarContextValue, SidebarGroupContextValue } from './Sidebar.types';

export const SidebarContext = React.createContext<SidebarContextValue | undefined>(undefined);

export const useSidebarContext = () => {
  const context = React.useContext(SidebarContext);

  if (context === undefined) {
    throw new Error('useSidebarContext must be used within a <Sidebar>');
  }

  return context;
};

export const SidebarGroupContext = React.createContext<SidebarGroupContextValue | undefined>(
  undefined,
);

export const useSidebarGroupContext = () => {
  const context = React.useContext(SidebarGroupContext);

  if (context === undefined) {
    throw new Error('useSidebarGroupContext must be used within a <Sidebar.Group>');
  }

  return context;
};

/**
 * The sidebar's collapsed state, for anything under a `SidebarProvider` (or inside a `Sidebar`):
 * a toggle in the page's top bar, a page that lays out differently beside the collapsed rail.
 */
export const useSidebar = () => {
  const context = React.useContext(SidebarContext);

  if (context === undefined) {
    throw new Error('useSidebar must be used within a <SidebarProvider>');
  }

  const { isCollapsed: collapsed, setCollapsed, toggle } = context;

  return React.useMemo(
    () => ({ collapsed, setCollapsed, toggle }),
    [collapsed, setCollapsed, toggle],
  );
};
