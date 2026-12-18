import { type ComponentRef, forwardRef } from 'react';

import { DropdownMenu } from '../dropdown/DropdownMenu';
import type { MultiSelectGroupProps } from './MultiSelect.types';

export const MultiSelectGroup = forwardRef<
  ComponentRef<typeof DropdownMenu.Group>,
  MultiSelectGroupProps
>((props, ref) => <DropdownMenu.Group ref={ref} data-slot="multi-select-group" {...props} />);

MultiSelectGroup.displayName = 'MultiSelect.Group';
