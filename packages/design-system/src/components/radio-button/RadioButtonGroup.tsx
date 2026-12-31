import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cn } from 'src/lib/utils';

import {
  FormFieldControlReset,
  useFormFieldControl,
  useFormFieldControlPart,
} from '../form-field/FormField.context';
import type { RadioButtonGroupProps } from './RadioButton.types';

const RadioButtonGroup = ({
  ref,
  orientation = 'vertical',
  className,
  children,
  ...props
}: RadioButtonGroupProps) => {
  const fieldAria = useFormFieldControl(props);
  const controlPart = useFormFieldControlPart();
  return (
    <FormFieldControlReset>
      <RadioGroupPrimitive.Root
        ref={ref}
        aria-orientation={orientation}
        data-orientation={orientation}
        className={cn(
          'flex',
          orientation === 'vertical' ? 'gap-ws-7 flex-col' : 'gap-ws-11',
          className,
        )}
        data-slot="radio-button-group"
        {...controlPart}
        {...props}
        {...fieldAria}
      >
        {children}
      </RadioGroupPrimitive.Root>
    </FormFieldControlReset>
  );
};

RadioButtonGroup.displayName = 'RadioButton.Group';

export { RadioButtonGroup };
