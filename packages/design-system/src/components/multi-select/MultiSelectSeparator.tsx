import { DropdownMenu } from '../dropdown/DropdownMenu';
import type { MultiSelectSeparatorProps } from './MultiSelect.types';

export const MultiSelectSeparator = ({ ref, ...props }: MultiSelectSeparatorProps) => (
  <DropdownMenu.Separator ref={ref} data-slot="multi-select-separator" {...props} />
);

MultiSelectSeparator.displayName = 'MultiSelect.Separator';
