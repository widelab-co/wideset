import { omitUndefined } from 'src/lib/omitUndefined';

import type { TextInputInfoProps } from './TextInput.types';
import { TextInputInfo } from './TextInputInfo';

export type TextInputPrefixProps = Omit<TextInputInfoProps, 'position'>;

export const TextInputPrefix = (props: TextInputPrefixProps) => {
  return (
    <TextInputInfo data-slot="text-input-prefix" position="prefix" {...omitUndefined(props)} />
  );
};

TextInputPrefix.displayName = 'TextInput.Prefix';
