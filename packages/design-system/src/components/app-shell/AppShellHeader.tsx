import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useAppShellContext } from './AppShell.context';
import type { AppShellHeaderProps } from './AppShell.types';
import { appShellHeaderVariants } from './AppShell.variants';

const AppShellHeader = React.forwardRef<HTMLElement, AppShellHeaderProps>(
  ({ className, ...props }, ref) => {
    const { direction } = useAppShellContext();

    return (
      <header
        ref={ref}
        data-slot="app-shell-header"
        className={cn(appShellHeaderVariants({ direction }), className)}
        {...props}
      />
    );
  },
);

AppShellHeader.displayName = 'AppShell.Header';

export { AppShellHeader };
