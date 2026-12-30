import { cn } from 'src/lib/utils';

import type { AppShellActionsProps } from './AppShell.types';
import { appShellActionsVariants } from './AppShell.variants';

const AppShellActions = ({ ref, className, ...props }: AppShellActionsProps) => (
  <div
    ref={ref}
    data-slot="app-shell-actions"
    className={cn(appShellActionsVariants(), className)}
    {...props}
  />
);

AppShellActions.displayName = 'AppShell.Actions';

export { AppShellActions };
