import * as React from 'react';
import { cn } from 'src/lib/utils';

import { AppShellContext } from '../app-shell/AppShell.context';
import { SidebarContext, useSidebarContext } from './Sidebar.context';
import type { SidebarProps } from './Sidebar.types';
import {
  sidebarMotionVariants,
  sidebarSurfaceByDirection,
  sidebarVariants,
} from './Sidebar.variants';
import { SidebarProvider } from './SidebarProvider';

type SidebarElementProps = Omit<
  SidebarProps,
  'defaultCollapsed' | 'collapsed' | 'onCollapsedChange'
>;

/** The sidebar's element. Its state comes from the provider above it. */
const SidebarElement = React.forwardRef<HTMLDivElement, SidebarElementProps>(
  ({ surface: surfaceProp, defaultMotion, id: idProp, className, children, ...props }, ref) => {
    const context = useSidebarContext();
    const { isCollapsed, sidebarId, registerSidebarId } = context;
    const motion = defaultMotion ?? context.motion;
    // Inside an AppShell the sidebar takes the surface of the app's direction; its own
    // `surface` prop wins.
    const direction = React.useContext(AppShellContext)?.direction;
    const surface = surfaceProp ?? (direction ? sidebarSurfaceByDirection[direction] : 'page');

    React.useEffect(() => {
      if (idProp === undefined) return;
      registerSidebarId(idProp);
      return () => registerSidebarId(undefined);
    }, [idProp, registerSidebarId]);

    // The parts read `motion` from the context: the sidebar's own `defaultMotion` wins for them.
    const contextValue = React.useMemo(
      () => ({ ...context, motion, insideSidebar: true }),
      [context, motion],
    );

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
          ref={ref}
          id={idProp ?? sidebarId}
          data-slot="sidebar"
          data-state={isCollapsed ? 'collapsed' : 'expanded'}
          className={cn(
            sidebarVariants({
              collapsed: isCollapsed,
              surface,
            }),
            sidebarMotionVariants({ enabled: motion }),
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </SidebarContext.Provider>
    );
  },
);

SidebarElement.displayName = 'Sidebar';

const SidebarRoot = React.forwardRef<HTMLDivElement, SidebarProps>(
  ({ defaultCollapsed, collapsed, onCollapsedChange, ...props }, ref) => {
    const provided = React.useContext(SidebarContext) !== undefined;

    // Under a SidebarProvider the state is the provider's. On its own, the sidebar is its own
    // provider and takes the state props itself.
    if (provided) return <SidebarElement ref={ref} {...props} />;

    return (
      <SidebarProvider
        defaultCollapsed={defaultCollapsed}
        collapsed={collapsed}
        onCollapsedChange={onCollapsedChange}
        defaultMotion={props.defaultMotion}
      >
        <SidebarElement ref={ref} {...props} />
      </SidebarProvider>
    );
  },
);

SidebarRoot.displayName = 'Sidebar';

export { SidebarRoot };
