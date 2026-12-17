import { SelectContent } from '../select/SelectContent';
import type { MultiSelectContentProps } from './MultiSelect.types';

export const MultiSelectContent = ({ ref, ...props }: MultiSelectContentProps) => (
  <SelectContent ref={ref} data-slot="multi-select-content" {...props} />
);

MultiSelectContent.displayName = 'MultiSelect.Content';
