import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

import { DropdownMenuPortalContext } from './DropdownMenu.context';
import type { DropdownMenuPortalProps } from './DropdownMenu.types';

export const DropdownMenuPortal = (props: DropdownMenuPortalProps) => (
  <DropdownMenuPortalContext value={{ container: props.container, hasExplicitPortal: true }}>
    <DropdownMenuPrimitive.Portal {...props} />
  </DropdownMenuPortalContext>
);

DropdownMenuPortal.displayName = 'DropdownMenu.Portal';
