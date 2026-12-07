import * as React from 'react';
import { cn } from 'src/lib/utils';

import { Tooltip } from '../tooltip/Tooltip';
import { useSidebarContext, useSidebarGroupContext } from './Sidebar.context';
import type { SidebarGroupTitleProps } from './Sidebar.types';

/**
 * The heading over a group's items: Figma's Sidebar Item `Type=Group`. It names the group for
 * screen readers. Collapsed, the rail cuts it to its first letters ("P…") and hovering it shows
 * the whole of it.
 */
const SidebarGroupTitle = React.forwardRef<HTMLDivElement, SidebarGroupTitleProps>(
  ({ children, className, ...props }, ref) => {
    const { isCollapsed, motion } = useSidebarContext();
    const { titleId, setTitled } = useSidebarGroupContext();

    React.useEffect(() => {
      setTitled(true);
      return () => setTitled(false);
    }, [setTitled]);

    return (
      <div
        ref={ref}
        data-slot="sidebar-group-title"
        className={cn('h-ws-16 flex min-w-0 items-end', className)}
        {...props}
      >
        <Tooltip defaultMotion={motion}>
          <Tooltip.Trigger asChild>
            <span
              id={titleId}
              className="typography-caption-strong-md text-ws-static-subtle px-ws-5 py-ws-3 min-w-0 flex-1 truncate"
            >
              {children}
            </span>
          </Tooltip.Trigger>
          {isCollapsed ? <Tooltip.Content side="right">{children}</Tooltip.Content> : null}
        </Tooltip>
      </div>
    );
  },
);

SidebarGroupTitle.displayName = 'Sidebar.GroupTitle';

export { SidebarGroupTitle };
