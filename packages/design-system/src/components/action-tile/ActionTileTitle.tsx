import { cn } from 'src/lib/utils';

import type { TitleProps } from './ActionTile.types';

const ActionTileTitle = ({ ref, children, className, ...props }: TitleProps) => (
  <p
    ref={ref}
    data-slot="action-tile-title"
    {...props}
    className={cn(
      'text-ws-static-strong typography-label-strong-sm group-[.is-disabled]:text-ws-static-subtle',
      className,
    )}
  >
    {children}
  </p>
);

ActionTileTitle.displayName = 'ActionTile.Title';

export { ActionTileTitle };
