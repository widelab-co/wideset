import { cn } from 'src/lib/utils';

import { useAppShellContext } from './AppShell.context';
import type { AppShellHeaderProps } from './AppShell.types';
import { appShellHeaderVariants } from './AppShell.variants';

const AppShellHeader = ({ ref, className, ...props }: AppShellHeaderProps) => {
  const { direction } = useAppShellContext();

  return (
    <header
      ref={ref}
      data-slot="app-shell-header"
      className={cn(appShellHeaderVariants({ direction }), className)}
      {...props}
    />
  );
};

AppShellHeader.displayName = 'AppShell.Header';

export { AppShellHeader };
