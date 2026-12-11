import { cn } from 'src/lib/utils';

import { ScrollArea } from '../scroll-area/ScrollArea';
import { useSidebarContext } from './Sidebar.context';
import type { SidebarSectionProps } from './Sidebar.types';

const SidebarSection = ({ scrollable, children, className, ...props }: SidebarSectionProps) => {
  const { isCollapsed } = useSidebarContext();

  return (
    <div
      data-slot="sidebar-section"
      className={cn('w-full min-w-0', scrollable && 'min-h-0 flex-1', className)}
      {...props}
    >
      {scrollable ? (
        <ScrollArea
          className={cn('h-full', !isCollapsed && '-mr-ws-6')}
          indicatorHidden={isCollapsed}
        >
          {children}
        </ScrollArea>
      ) : (
        children
      )}
    </div>
  );
};

SidebarSection.displayName = 'Sidebar.Section';

export { SidebarSection };
