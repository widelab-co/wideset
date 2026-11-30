import { RiSideBarLine } from '@remixicon/react';
import * as React from 'react';
import { cn } from 'src/lib/utils';

import { ButtonContext } from '../button/Button.context';
import { ButtonIcon } from '../button/ButtonIcon';
import { IconButton } from '../button/IconButton';
import { iconButtonVariants } from '../button/IconButton.variants';
import { useAppShellContext } from './AppShell.context';
import { useIsomorphicLayoutEffect } from './AppShell.hooks';
import type { AppShellSidebarTriggerProps } from './AppShell.types';
import { appShellSidebarTriggerVariants } from './AppShell.variants';

const AppShellSidebarTrigger = React.forwardRef<HTMLButtonElement, AppShellSidebarTriggerProps>(
  (
    {
      className,
      onClick,
      'aria-label': ariaLabelProp,
      expandLabel = 'Expand sidebar',
      collapseLabel = 'Collapse sidebar',
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    // The Sidebar registers before paint in the browser and never on the server. Until then an
    // inert copy holds the trigger's place, so the server HTML lays out like the hydrated page.
    const { sidebar } = useAppShellContext();
    const [isMounted, setIsMounted] = React.useState(false);
    useIsomorphicLayoutEffect(() => setIsMounted(true), []);

    if (!sidebar) {
      if (isMounted) return null;

      return (
        <ButtonContext.Provider value={{ size: 'sm', preset: 'ghost' }}>
          <span
            aria-hidden
            data-slot="app-shell-sidebar-trigger-placeholder"
            style={props.style}
            className={cn(
              iconButtonVariants({ variant: 'secondary', preset: 'ghost', size: 'sm' }),
              appShellSidebarTriggerVariants(),
              'pointer-events-none',
              className,
            )}
          >
            <ButtonIcon icon={RiSideBarLine} className="text-ws-static-subtle size-ws-9" />
          </span>
        </ButtonContext.Provider>
      );
    }

    const isCollapsed = sidebar.isCollapsed;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);

      if (!event.defaultPrevented) sidebar.toggle();
    };

    return (
      <IconButton
        data-slot="app-shell-sidebar-trigger"
        {...props}
        ref={ref}
        icon={RiSideBarLine}
        variant="secondary"
        preset="ghost"
        size="sm"
        iconClassName="text-ws-static-subtle size-ws-9"
        onClick={handleClick}
        defaultMotion={defaultMotion ?? sidebar.motion}
        aria-label={ariaLabelProp || (isCollapsed ? expandLabel : collapseLabel)}
        aria-expanded={!isCollapsed}
        aria-controls={sidebar.sidebarId}
        className={cn(appShellSidebarTriggerVariants(), className)}
      />
    );
  },
);

AppShellSidebarTrigger.displayName = 'AppShell.SidebarTrigger';

export { AppShellSidebarTrigger };
