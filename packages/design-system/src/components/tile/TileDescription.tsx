import { cn } from 'src/lib/utils';

import type { DescriptionProps } from './Tile.types';

const TileDescription = ({ ref, children, className, ...props }: DescriptionProps) => (
  <p
    ref={ref}
    data-slot="tile-description"
    {...props}
    className={cn('typography-body-sm text-ws-static-subtle', className)}
  >
    {children}
  </p>
);

TileDescription.displayName = 'Tile.Description';

export { TileDescription };
