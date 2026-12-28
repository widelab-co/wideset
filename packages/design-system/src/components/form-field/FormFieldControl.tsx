import { Slot } from '@radix-ui/react-slot';
import type { Ref } from 'react';

import {
  FormFieldControlReset,
  useFormFieldControl,
  useFormFieldControlId,
} from './FormField.context';
import type { FormFieldControlProps } from './FormField.types';

const FormFieldControlSlot = ({
  id,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ref,
  ...props
}: Omit<FormFieldControlProps, 'asChild'>) => {
  const controlId = useFormFieldControlId(id);
  const fieldAria = useFormFieldControl({
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
  });

  return (
    <FormFieldControlReset>
      <Slot
        ref={ref as Ref<HTMLElement>}
        data-slot="form-field-control"
        data-form-field-part="control"
        {...props}
        id={controlId}
        {...fieldAria}
      />
    </FormFieldControlReset>
  );
};

export const FormFieldControl = ({ asChild = false, ref, ...props }: FormFieldControlProps) =>
  asChild ? (
    <FormFieldControlSlot ref={ref} {...props} />
  ) : (
    <div ref={ref} data-slot="form-field-control" data-form-field-part="control" {...props} />
  );

FormFieldControl.displayName = 'FormField.Control';
