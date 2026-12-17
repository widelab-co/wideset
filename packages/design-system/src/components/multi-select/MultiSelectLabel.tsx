import { DropdownMenu } from '../dropdown/DropdownMenu';
import type { MultiSelectLabelProps } from './MultiSelect.types';

export const MultiSelectLabel = ({ ref, ...props }: MultiSelectLabelProps) => (
  <DropdownMenu.Label ref={ref} data-slot="multi-select-label" {...props} />
);

MultiSelectLabel.displayName = 'MultiSelect.Label';
