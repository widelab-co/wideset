import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { EntityProps } from './ActionTile.types';

const ActionTileEntity = ({ ref, className, icon, ...props }: EntityProps) => (
  <div
    ref={ref}
    className={cn(
      'rounded-ws-control-lg bg-ws-non-semantic-purple-strong size-ws-14 flex items-center justify-center',
      className,
    )}
    data-slot="action-tile-entity"
    {...props}
  >
    <Icon
      icon={icon}
      aria-hidden="true"
      focusable="false"
      className="text-ws-non-semantic-purple-on-strong size-ws-11"
    />
  </div>
);

ActionTileEntity.displayName = 'ActionTile.Entity';

export { ActionTileEntity };
