import { type ComponentRef, forwardRef } from 'react';

import { SelectContent } from '../select/SelectContent';
import type { MultiSelectContentProps } from './MultiSelect.types';

export const MultiSelectContent = forwardRef<
  ComponentRef<typeof SelectContent>,
  MultiSelectContentProps
>((props, ref) => <SelectContent ref={ref} data-slot="multi-select-content" {...props} />);

MultiSelectContent.displayName = 'MultiSelect.Content';
