import * as React from 'react';
import { cn } from 'src/lib/utils';

import { SidebarContext } from './Sidebar.context';
import type { SidebarHeaderProps } from './Sidebar.types';

const SidebarHeader = ({ children, className, ...props }: SidebarHeaderProps) => {
  // Collapsed, the header keeps its content and clips it to the rail's column: what comes first
  // in a row (the mark) stays where it was, the rest is cut off.
  const isCollapsed = React.useContext(SidebarContext)?.isCollapsed;
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        // A row: the content, then the trigger. The content takes the width the trigger leaves
        // and gives it all up in the rail; the header owns the vertical padding, so it is as tall
        // collapsed as expanded.
        'py-ws-3 flex w-full min-w-0 shrink-0 items-center empty:hidden',
        '[&>:not([data-slot=sidebar-trigger])]:min-w-0 [&>:not([data-slot=sidebar-trigger])]:flex-1',
        // The negative inset leaves room for a focus ring around the mark or the trigger.
        isCollapsed && '[clip-path:inset(calc(var(--spacing-ws-3)*-1))]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

SidebarHeader.displayName = 'Sidebar.Header';

export { SidebarHeader };
