import type React from 'react';

const StatusBadgeLabel = ({ ref, className, children, ...props }: React.ComponentProps<'div'>) => (
  <div ref={ref} data-slot="status-badge-label" className={className} {...props}>
    {children}
  </div>
);
StatusBadgeLabel.displayName = 'StatusBadge.Label';

export { StatusBadgeLabel };
