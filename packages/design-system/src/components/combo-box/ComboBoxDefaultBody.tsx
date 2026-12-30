import { type ReactNode, useContext } from 'react';
import { cn } from 'src/lib/utils';

import { TextInput } from '../text-input/TextInput';
import { ComboBoxRootPropsContext, useComboBoxContext } from './ComboBox.context';
import { ComboBoxContent } from './ComboBoxContent';
import { ComboBoxEmpty } from './ComboBoxEmpty';
import { ComboBoxItem } from './ComboBoxItem';
import { ComboBoxTrigger } from './ComboBoxTrigger';

export const ComboBoxDefaultBody = ({
  children,
  noResultsLabel,
}: {
  children?: ReactNode;
  noResultsLabel?: string;
}) => {
  const rootProps = useContext(ComboBoxRootPropsContext);
  const { options, currentValue, filteredOptions, disallowCustomValue } = useComboBoxContext();
  const optionPrefix = options?.find((option) => option.value === currentValue)?.prefix;
  const prefix = children ?? (optionPrefix && <TextInput.Prefix>{optionPrefix}</TextInput.Prefix>);

  return (
    <>
      <ComboBoxTrigger
        className={cn('relative w-[16rem]', rootProps?.className)}
        hasPrefix={Boolean(prefix)}
      >
        {prefix}
      </ComboBoxTrigger>
      {filteredOptions.length > 0 && (
        <ComboBoxContent>
          {filteredOptions.map((option) => (
            <ComboBoxItem key={option.value} value={option.value} />
          ))}
        </ComboBoxContent>
      )}
      {disallowCustomValue && <ComboBoxEmpty>{noResultsLabel}</ComboBoxEmpty>}
    </>
  );
};

ComboBoxDefaultBody.displayName = 'ComboBoxDefaultBody';
