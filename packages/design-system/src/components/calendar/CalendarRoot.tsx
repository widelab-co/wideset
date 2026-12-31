import { useComposedRefs } from '@radix-ui/react-compose-refs';
import type { RootProps } from 'react-day-picker';

import {
  FormFieldControlReset,
  useFormFieldControl,
  useFormFieldControlPart,
} from '../form-field/FormField.context';
import { useCalendarContext } from './Calendar.context';

const CalendarRoot = ({ rootRef, role, ...props }: RootProps) => {
  const { ref } = useCalendarContext();
  const composedRef = useComposedRefs(rootRef, ref);

  const fieldAria = useFormFieldControl({});
  const controlPart = useFormFieldControlPart();
  const isFieldControl = 'data-form-field-part' in controlPart;

  return (
    <FormFieldControlReset>
      <div
        ref={composedRef}
        {...controlPart}
        {...props}
        role={role ?? (isFieldControl ? 'group' : undefined)}
        {...fieldAria}
      />
    </FormFieldControlReset>
  );
};

CalendarRoot.displayName = 'CalendarRoot';

export { CalendarRoot };
