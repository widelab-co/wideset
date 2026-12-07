import * as React from 'react';
import { cn } from 'src/lib/utils';

import { SidebarContext } from './Sidebar.context';
import type { SidebarFooterProps } from './Sidebar.types';

/**
 * The bottom of the sidebar: an invite button, the account switcher. It never scrolls and keeps
 * the same inset as the sections above, so its edges line up with theirs.
 */
const SidebarFooter = React.forwardRef<HTMLDivElement, SidebarFooterProps>(
  ({ children, className, ...props }, ref) => {
    // Collapsed, the footer keeps its content and clips it to the rail's column: what comes
    // first in a row (the avatar) stays where it was, the rest is cut off.
    const isCollapsed = React.useContext(SidebarContext)?.isCollapsed;
    return (
      <div
        ref={ref}
        data-slot="sidebar-footer"
        className={cn(
          'mt-auto w-full min-w-0 shrink-0 empty:hidden',
          // The negative inset leaves room for a focus ring around the mark or the trigger.
          isCollapsed && '[clip-path:inset(calc(var(--spacing-ws-3)*-1))]',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

SidebarFooter.displayName = 'Sidebar.Footer';

export { SidebarFooter };
