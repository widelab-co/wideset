import { Slot } from '@radix-ui/react-slot';
import { type AriaAttributes, cloneElement, isValidElement, type Ref } from 'react';

import {
  FormFieldControlReset,
  useFormFieldControl,
  useFormFieldControlId,
} from './FormField.context';
import type { FormFieldControlProps } from './FormField.types';

type ControlChildProps = { id?: string } & Pick<
  AriaAttributes,
  'aria-describedby' | 'aria-invalid'
>;

const FormFieldControlSlot = ({
  id,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  children,
  ref,
  ...props
}: Omit<FormFieldControlProps, 'asChild'>) => {
  const child = isValidElement<ControlChildProps>(children) ? children : null;
  const controlId = useFormFieldControlId(id ?? child?.props.id);
  const fieldAria = useFormFieldControl({
    'aria-describedby':
      [ariaDescribedBy, child?.props['aria-describedby']].filter(Boolean).join(' ') || undefined,
    'aria-invalid': ariaInvalid ?? child?.props['aria-invalid'],
  });
  const wiring = { ...(controlId !== undefined && { id: controlId }), ...fieldAria };

  return (
    <FormFieldControlReset>
      <Slot
        ref={ref}
        data-slot="form-field-control"
        data-form-field-part="control"
        {...props}
        {...wiring}
      >
        {child ? cloneElement(child, wiring) : children}
      </Slot>
    </FormFieldControlReset>
  );
};

export const FormFieldControl = ({ asChild = false, ref, ...props }: FormFieldControlProps) =>
  asChild ? (
    <FormFieldControlSlot ref={ref} {...props} />
  ) : (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-slot="form-field-control"
      data-form-field-part="control"
      {...props}
    />
  );

FormFieldControl.displayName = 'FormField.Control';
