import { cn } from 'src/lib/utils';

import type { SidepanelHeaderProps } from './Sidepanel.types';
import { sidepanelHeaderVariants } from './Sidepanel.variants';

/** When adding Actions, wrap the title and description in one element beside Actions. */
const SidepanelHeader = ({ ref, className, divider = true, ...props }: SidepanelHeaderProps) => (
  <div
    ref={ref}
    data-slot="sidepanel-header"
    className={cn(sidepanelHeaderVariants({ divider }), className)}
    {...props}
  />
);
SidepanelHeader.displayName = 'Sidepanel.Header';

export { SidepanelHeader };
