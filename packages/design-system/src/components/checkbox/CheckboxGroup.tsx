import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { FormFieldControlReset, useFormFieldControl } from '../form-field/FormField.context';
import type { CheckboxGroupProps } from './Checkbox.types';

const CheckboxGroup = ({
  ref,
  orientation = 'vertical',
  className,
  children,
  ...props
}: CheckboxGroupProps) => {
  const fieldAria = useFormFieldControl(props);
  return (
    <div
      ref={ref}
      className={cn(
        'flex',
        orientation === 'vertical' ? 'gap-ws-7 flex-col' : 'gap-ws-11',
        className,
      )}
      role="group"
      data-slot="checkbox-group"
      {...omitUndefined(props)}
      {...fieldAria}
    >
      <FormFieldControlReset>{children}</FormFieldControlReset>
    </div>
  );
};

CheckboxGroup.displayName = 'Checkbox.Group';

export { CheckboxGroup };
