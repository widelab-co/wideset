import { useEffect } from 'react';

import { FieldLabel } from '../field-label/FieldLabel';
import { useFormFieldContext } from './FormField.context';
import type { FormFieldLabelProps } from './FormField.types';

export const FormFieldLabel = ({ htmlFor, id, children, ref, ...props }: FormFieldLabelProps) => {
  const { labelFor } = useFormFieldContext();
  const target = htmlFor ?? (id ? undefined : labelFor);

  useEffect(() => {
    if (!target || document.getElementById(target)) return;
    // eslint-disable-next-line no-console
    console.warn(
      `FormField.Label: \`for\` points at "${target}", but no element has that id. Give the control that \`id\`, or name it with \`aria-labelledby\` and give the label an \`id\`.`,
    );
  }, [target]);

  return (
    <FieldLabel
      ref={ref}
      data-slot="form-field-label"
      data-form-field-part="label"
      id={id}
      htmlFor={target}
      {...props}
    >
      {children}
      <FieldLabel.RequiredIndicator />
    </FieldLabel>
  );
};

FormFieldLabel.displayName = 'FormField.Label';
