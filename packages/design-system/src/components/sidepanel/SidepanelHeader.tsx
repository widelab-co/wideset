import { cn } from 'src/lib/utils';

import type { SidepanelHeaderProps } from './Sidepanel.types';

const SidepanelHeader = ({ ref, className, divider = true, ...props }: SidepanelHeaderProps) => (
  <div
    ref={ref}
    data-slot="sidepanel-header"
    className={cn('p-ws-12 flex flex-col', divider && 'border-ws-static-base border-b', className)}
    {...props}
  />
);
SidepanelHeader.displayName = 'Sidepanel.Header';

export { SidepanelHeader };
