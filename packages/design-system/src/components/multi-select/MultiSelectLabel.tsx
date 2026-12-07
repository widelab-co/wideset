import { type ComponentRef, forwardRef } from 'react';

import { DropdownMenu } from '../dropdown/DropdownMenu';
import type { MultiSelectLabelProps } from './MultiSelect.types';

export const MultiSelectLabel = forwardRef<
  ComponentRef<typeof DropdownMenu.Label>,
  MultiSelectLabelProps
>((props, ref) => <DropdownMenu.Label ref={ref} data-slot="multi-select-label" {...props} />);

MultiSelectLabel.displayName = 'MultiSelect.Label';
