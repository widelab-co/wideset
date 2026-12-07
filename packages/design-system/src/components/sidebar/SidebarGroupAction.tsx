import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useSidebarContext, useSidebarGroupContext } from './Sidebar.context';
import type { SidebarGroupActionProps } from './Sidebar.types';
import { sidebarGroupActionVariants } from './Sidebar.variants';

/**
 * A group's one action (a "+"), written right after its `Sidebar.GroupTitle`: it ends the
 * title's row, in line with the item suffixes. Hidden when the sidebar is collapsed.
 */
const SidebarGroupAction = React.forwardRef<HTMLDivElement, SidebarGroupActionProps>(
  ({ children, className, ...props }, ref) => {
    const { isCollapsed, motion } = useSidebarContext();
    useSidebarGroupContext();

    return (
      <div
        ref={ref}
        data-slot="sidebar-group-action"
        className={cn(sidebarGroupActionVariants({ collapsed: isCollapsed, motion }), className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);

SidebarGroupAction.displayName = 'Sidebar.GroupAction';

export { SidebarGroupAction };
