import { type ComponentRef, forwardRef } from 'react';

import { DropdownMenu } from '../dropdown/DropdownMenu';
import type { MultiSelectTriggerProps } from './MultiSelect.types';

export const MultiSelectTrigger = forwardRef<
  ComponentRef<typeof DropdownMenu.Trigger>,
  MultiSelectTriggerProps
>((props, ref) => <DropdownMenu.Trigger ref={ref} data-slot="multi-select-trigger" {...props} />);

MultiSelectTrigger.displayName = 'MultiSelect.Trigger';
