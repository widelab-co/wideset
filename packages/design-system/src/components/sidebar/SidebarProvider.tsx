import * as React from 'react';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { SidebarContext } from './Sidebar.context';
import type { SidebarProviderProps } from './Sidebar.types';

/**
 * Holds the sidebar's collapsed state above the sidebar, so a `Sidebar.Trigger` or `useSidebar()`
 * works anywhere under it: in the page's top bar, in the page itself. A `Sidebar` with no
 * provider above it creates its own. Renders no element.
 */
const SidebarProvider = ({
  defaultCollapsed,
  collapsed,
  onCollapsedChange,
  defaultMotion,
  children,
}: SidebarProviderProps) => {
  const motion = useDefaultMotion(defaultMotion);
  const [internalCollapsed, setInternalCollapsed] = React.useState(!!defaultCollapsed);
  const isControlled = collapsed !== undefined;
  const isCollapsed = isControlled ? !!collapsed : internalCollapsed;
  const generatedId = React.useId();
  // The sidebar's own `id`, when it has one: a trigger outside it points `aria-controls` at it.
  const [registeredId, registerSidebarId] = React.useState<string>();
  const sidebarId = registeredId ?? generatedId;

  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (next === isCollapsed) return;

      if (!isControlled) {
        setInternalCollapsed(next);
      }

      onCollapsedChange?.(next);
    },
    [isCollapsed, isControlled, onCollapsedChange],
  );

  // The state may be the caller's (controlled), so there is no updater to flip it from: the next
  // value comes from the one this render shows.
  const toggle = React.useCallback(() => {
    const next = !isCollapsed;
    setCollapsed(next);
  }, [setCollapsed, isCollapsed]);

  const contextValue = React.useMemo(
    () => ({
      isCollapsed,
      setCollapsed,
      toggle,
      motion,
      sidebarId,
      registerSidebarId,
      insideSidebar: false,
    }),
    [isCollapsed, setCollapsed, toggle, motion, sidebarId],
  );

  return <SidebarContext.Provider value={contextValue}>{children}</SidebarContext.Provider>;
};

SidebarProvider.displayName = 'SidebarProvider';

export { SidebarProvider };
