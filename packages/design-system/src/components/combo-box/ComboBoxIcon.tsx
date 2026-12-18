import { TextInput } from '../text-input/TextInput';
import type { ComboBoxIconProps } from './ComboBox.types';

export const ComboBoxIcon = (props: ComboBoxIconProps) => (
  <TextInput.Icon data-slot="combo-box-icon" {...props} />
);

ComboBoxIcon.displayName = 'ComboBox.Icon';
