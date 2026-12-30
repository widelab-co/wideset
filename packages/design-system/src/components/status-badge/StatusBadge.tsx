import { cn } from 'src/lib/utils';

import { StatusBadgeContext } from './StatusBadge.context';
import type { StatusBadgeProps, StatusBadgeWithSubComponents } from './StatusBadge.types';
import { statusBadgeVariants } from './StatusBadge.variants';
import { StatusBadgeIcon } from './StatusBadgeIcon';
import { StatusBadgeLabel } from './StatusBadgeLabel';

const StatusBadge = (({
  ref,
  children,
  color,
  size,
  className,
  emphasis,
  shape,
  ...props
}: StatusBadgeProps) => {
  return (
    <StatusBadgeContext value={{ size }}>
      <div
        ref={ref}
        data-slot="status-badge"
        className={cn(statusBadgeVariants({ color, size, emphasis, shape }), className)}
        {...props}
      >
        {children}
      </div>
    </StatusBadgeContext>
  );
}) as StatusBadgeWithSubComponents;

StatusBadge.displayName = 'StatusBadge';
StatusBadge.Icon = StatusBadgeIcon;
StatusBadge.Label = StatusBadgeLabel;

export { StatusBadge };
