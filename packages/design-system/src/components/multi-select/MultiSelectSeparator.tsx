import { type ComponentRef, forwardRef } from 'react';

import { DropdownMenu } from '../dropdown/DropdownMenu';
import type { MultiSelectSeparatorProps } from './MultiSelect.types';

export const MultiSelectSeparator = forwardRef<
  ComponentRef<typeof DropdownMenu.Separator>,
  MultiSelectSeparatorProps
>((props, ref) => (
  <DropdownMenu.Separator ref={ref} data-slot="multi-select-separator" {...props} />
));

MultiSelectSeparator.displayName = 'MultiSelect.Separator';
