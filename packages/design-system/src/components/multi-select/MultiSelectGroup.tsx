import { DropdownMenu } from '../dropdown/DropdownMenu';
import type { MultiSelectGroupProps } from './MultiSelect.types';

export const MultiSelectGroup = ({ ref, ...props }: MultiSelectGroupProps) => (
  <DropdownMenu.Group ref={ref} data-slot="multi-select-group" {...props} />
);

MultiSelectGroup.displayName = 'MultiSelect.Group';
