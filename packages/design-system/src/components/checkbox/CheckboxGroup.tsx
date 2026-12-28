import * as React from 'react';
import { cn } from 'src/lib/utils';

import {
  FormFieldControlReset,
  useFormFieldControl,
  useFormFieldControlPart,
} from '../form-field/FormField.context';
import type { CheckboxGroupProps } from './Checkbox.types';

const CheckboxGroup = React.forwardRef<HTMLDivElement, CheckboxGroupProps>(
  ({ orientation = 'vertical', className, children, ...props }, ref) => {
    const fieldAria = useFormFieldControl(props);
    const controlPart = useFormFieldControlPart();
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
        {...controlPart}
        {...props}
        {...fieldAria}
      >
        <FormFieldControlReset>{children}</FormFieldControlReset>
      </div>
    );
  },
);

CheckboxGroup.displayName = 'Checkbox.Group';

export { CheckboxGroup };
