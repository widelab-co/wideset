import { cn } from 'src/lib/utils';

import type { SidepanelFooterProps } from './Sidepanel.types';

const SidepanelFooter = ({ ref, className, divider = true, ...props }: SidepanelFooterProps) => (
  <div
    ref={ref}
    data-slot="sidepanel-footer"
    className={cn('gap-ws-5 p-ws-12 flex', divider && 'border-ws-static-base border-t', className)}
    {...props}
  />
);
SidepanelFooter.displayName = 'Sidepanel.Footer';

export { SidepanelFooter };
