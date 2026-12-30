import { useContext } from 'react';

import { TextInput } from '../text-input/TextInput';
import { ComboBoxRootPropsContext } from './ComboBox.context';
import type { ComboBoxPrefixProps } from './ComboBox.types';
import { ComboBoxDefaultBody } from './ComboBoxDefaultBody';

export const ComboBoxPrefix = (props: ComboBoxPrefixProps) => {
  const isOutsideTrigger = useContext(ComboBoxRootPropsContext) !== null;
  const prefix = <TextInput.Prefix data-slot="combo-box-prefix" {...props} />;

  return isOutsideTrigger ? <ComboBoxDefaultBody>{prefix}</ComboBoxDefaultBody> : prefix;
};

ComboBoxPrefix.displayName = 'ComboBox.Prefix';
