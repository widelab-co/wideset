import { TextInput } from '../text-input/TextInput';
import type { ComboBoxPrefixProps } from './ComboBox.types';

export const ComboBoxPrefix = (props: ComboBoxPrefixProps) => (
  <TextInput.Prefix data-slot="combo-box-prefix" {...props} />
);

ComboBoxPrefix.displayName = 'ComboBox.Prefix';
