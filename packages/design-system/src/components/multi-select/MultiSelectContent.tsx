import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';

import { SelectContent } from '../select/SelectContent';
import type { MultiSelectContentProps } from './MultiSelect.types';

export const MultiSelectContent: ForwardRefExoticComponent<
  MultiSelectContentProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, MultiSelectContentProps>((props, ref) => (
  <SelectContent ref={ref} data-slot="multi-select-content" {...props} />
));

MultiSelectContent.displayName = 'MultiSelect.Content';
