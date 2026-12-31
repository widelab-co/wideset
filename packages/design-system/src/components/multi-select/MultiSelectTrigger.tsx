import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { useContext } from 'react';

import { DropdownMenu } from '../dropdown/DropdownMenu';
import { useFormFieldControl } from '../form-field/FormField.context';
import { mergeTriggerProps } from '../select/Select.logic';
import { MultiSelectRootPropsContext } from './MultiSelect.context';
import type { MultiSelectTriggerProps } from './MultiSelect.types';

export const MultiSelectTrigger = ({ ref, ...ownProps }: MultiSelectTriggerProps) => {
  const rootProps = useContext(MultiSelectRootPropsContext);
  const composedRef = useComposedRefs(rootProps?.ref, ref);
  const props = mergeTriggerProps(rootProps, ownProps);
  const fieldAria = useFormFieldControl(props);

  return (
    <DropdownMenu.Trigger
      data-slot="multi-select-trigger"
      {...props}
      {...fieldAria}
      ref={composedRef}
    />
  );
};

MultiSelectTrigger.displayName = 'MultiSelect.Trigger';
