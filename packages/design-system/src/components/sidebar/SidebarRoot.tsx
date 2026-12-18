import * as React from 'react';
import { useIsomorphicLayoutEffect } from 'src/hooks/useIsomorphicLayoutEffect';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { SidebarContext, SidebarHostContext } from './Sidebar.context';
import type { SidebarContextValue, SidebarProps } from './Sidebar.types';
import { sidebarMotionVariants, sidebarVariants } from './Sidebar.variants';

const SidebarRoot = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      defaultCollapsed,
      collapsed,
      onCollapsedChange,
      surface: surfaceProp,
      defaultMotion,
      id: idProp,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const host = React.useContext(SidebarHostContext);
    const surface = surfaceProp ?? host?.surface ?? 'page';
    const [internalCollapsed, setInternalCollapsed] = React.useState(!!defaultCollapsed);
    const isControlled = collapsed !== undefined;
    const isCollapsed = isControlled ? !!collapsed : internalCollapsed;
    const generatedId = React.useId();
    const sidebarId = idProp ?? generatedId;

    const toggle = React.useCallback(() => {
      const next = !isCollapsed;

      if (!isControlled) {
        setInternalCollapsed(next);
      }

      onCollapsedChange?.(next);
    }, [isControlled, onCollapsedChange, isCollapsed]);

    const contextValue = React.useMemo<SidebarContextValue>(
      () => ({ isCollapsed, toggle, motion, sidebarId }),
      [isCollapsed, toggle, motion, sidebarId],
    );

    const register = host?.register;
    useIsomorphicLayoutEffect(() => {
      if (!register) return;

      const isOwn = (current: SidebarContextValue | null) => current?.sidebarId === sidebarId;
      register((current) => (current && !isOwn(current) ? current : contextValue));

      return () => register((current) => (isOwn(current) ? null : current));
    }, [register, contextValue, sidebarId]);

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
          ref={ref}
          id={sidebarId}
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

SidebarRoot.displayName = 'Sidebar';

export { SidebarRoot };
