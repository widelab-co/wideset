import * as React from 'react';
import { cn } from 'src/lib/utils';

import { SidebarHostContext } from '../sidebar/Sidebar.context';
import type { SidebarContextValue } from '../sidebar/Sidebar.types';
import { AppShellContext } from './AppShell.context';
import type { AppShellProps, AppShellWithSubComponents } from './AppShell.types';
import { appShellSidebarSurface, appShellVariants } from './AppShell.variants';
import { AppShellActions } from './AppShellActions';
import { AppShellHeader } from './AppShellHeader';
import { AppShellMain } from './AppShellMain';
import { AppShellTrigger } from './AppShellTrigger';

const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(
  ({ direction = 'inset', className, children, ...props }, ref) => {
    const [sidebar, registerSidebar] = React.useState<SidebarContextValue | null>(null);
    const contextValue = React.useMemo(() => ({ direction, sidebar }), [direction, sidebar]);
    const sidebarHost = React.useMemo(
      () => ({ surface: appShellSidebarSurface[direction], register: registerSidebar }),
      [direction],
    );

    return (
      <AppShellContext.Provider value={contextValue}>
        <SidebarHostContext.Provider value={sidebarHost}>
          <div
            ref={ref}
            data-slot="app-shell"
            data-direction={direction}
            className={cn(appShellVariants({ direction }), className)}
            {...props}
          >
            {children}
          </div>
        </SidebarHostContext.Provider>
      </AppShellContext.Provider>
    );
  },
) as AppShellWithSubComponents;

AppShell.displayName = 'AppShell';
AppShell.Main = AppShellMain;
AppShell.Header = AppShellHeader;
AppShell.Actions = AppShellActions;
AppShell.Trigger = AppShellTrigger;

export { AppShell };
