import * as React from 'react';
import { cn } from 'src/lib/utils';

import { SidebarGroupContext } from './Sidebar.context';
import type { SidebarGroupProps } from './Sidebar.types';

/**
 * A run of items. With a `Sidebar.GroupTitle` it is a named group; the title and a
 * `Sidebar.GroupAction` after it share one row, everything else stacks below.
 */
const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(
  ({ children, className, ...props }, ref) => {
    const titleId = React.useId();
    const [titled, setTitled] = React.useState(false);
    const contextValue = React.useMemo(() => ({ titleId, setTitled }), [titleId]);

    return (
      <SidebarGroupContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-slot="sidebar-group"
          role={titled ? 'group' : undefined}
          aria-labelledby={titled ? titleId : undefined}
          className={cn(
            // Two columns: the title, and an action as wide as itself. Every other child spans
            // both, so it takes a row of its own.
            'gap-y-ws-2 grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto]',
            '[&>:not([data-slot=sidebar-group-title],[data-slot=sidebar-group-action])]:col-span-full',
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </SidebarGroupContext.Provider>
    );
  },
);

SidebarGroup.displayName = 'Sidebar.Group';

export { SidebarGroup };
