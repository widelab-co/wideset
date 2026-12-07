import * as React from 'react';
import { cn } from 'src/lib/utils';

import { ScrollArea } from '../scroll-area/ScrollArea';
import { useSidebarContext } from './Sidebar.context';
import type { SidebarContentProps } from './Sidebar.types';

/**
 * Everything between the header and the footer: the groups and items. It takes the height they
 * leave and is the sidebar's one scroll area.
 */
const SidebarContent = React.forwardRef<HTMLDivElement, SidebarContentProps>(
  ({ children, className, ...props }, ref) => {
    const { isCollapsed } = useSidebarContext();

    return (
      <div
        ref={ref}
        data-slot="sidebar-content"
        className={cn('min-h-0 w-full min-w-0 flex-1', className)}
        {...props}
      >
        {/* Expanded, the bar sits in the sidebar's right padding (-mr), so the items end where the
            header and footer end. Collapsed, a bar's gutter would push every item off the rail's
            centre line, so there is none: the rail scrolls by wheel, touch and keyboard. */}
        <ScrollArea
          className={cn('h-full', !isCollapsed && '-mr-ws-6')}
          indicatorHidden={isCollapsed}
        >
          {/* contain-inline-size: the viewport sizes its content to the widest child, and an
              item's label is always mounted, so without it the list stays as wide as its longest
              label and the rail only clips it. */}
          <div className="gap-ws-7 flex flex-col contain-inline-size">{children}</div>
        </ScrollArea>
      </div>
    );
  },
);

SidebarContent.displayName = 'Sidebar.Content';

export { SidebarContent };
