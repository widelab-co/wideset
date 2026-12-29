import { cn } from 'src/lib/utils';

import type { TitleProps } from './Tile.types';

const TileTitle = ({ ref, children, className, ...props }: TitleProps) => (
  <p
    ref={ref}
    data-slot="tile-title"
    {...props}
    className={cn(
      'text-ws-static-strong typography-label-strong-sm group-[.is-disabled]:text-ws-static-subtle',
      className,
    )}
  >
    {children}
  </p>
);

TileTitle.displayName = 'Tile.Title';

export { TileTitle };
