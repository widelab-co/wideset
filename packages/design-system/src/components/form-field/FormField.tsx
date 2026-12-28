import type { Ref } from 'react';
import { useId, useMemo } from 'react';
import { cn } from 'src/lib/utils';

import {
  createControlIdClaim,
  FormFieldControlProvider,
  FormFieldProvider,
} from './FormField.context';
import type { FormFieldProps, FormFieldWithSubComponents } from './FormField.types';
import { formFieldVariants } from './FormField.variants';
import { FormFieldAside } from './FormFieldAside';
import { FormFieldControl } from './FormFieldControl';
import { FormFieldDescription } from './FormFieldDescription';
import { FormFieldError } from './FormFieldError';
import { FormFieldLabel } from './FormFieldLabel';
import { FormFieldLabelSuffix } from './FormFieldLabelSuffix';
import { FormFieldTooltip } from './FormFieldTooltip';

const FormField = (({
  children,
  variant,
  invalid = false,
  WrapperComponent: Root = 'div',
  className,
  ref,
  ...props
}: FormFieldProps) => {
  const baseId = useId();
  const controlId = Root === 'fieldset' ? undefined : `${baseId}-control`;
  const descriptionId = `${baseId}-description`;
  const errorId = `${baseId}-error`;

  const field = useMemo(
    () => ({ invalid, labelFor: controlId, descriptionId, errorId }),
    [controlId, descriptionId, errorId, invalid],
  );
  const claim = useMemo(() => createControlIdClaim(), []);
  const control = useMemo(
    () => ({ helperTextId: invalid ? errorId : descriptionId, invalid, controlId, claim }),
    [claim, controlId, descriptionId, errorId, invalid],
  );

  return (
    <FormFieldProvider value={field}>
      <FormFieldControlProvider value={control}>
        <Root
          ref={ref as Ref<HTMLDivElement & HTMLFieldSetElement>}
          data-slot="form-field"
          className={cn(formFieldVariants({ variant }), className)}
          {...props}
        >
          {children}
        </Root>
      </FormFieldControlProvider>
    </FormFieldProvider>
  );
}) as FormFieldWithSubComponents;

FormField.displayName = 'FormField';

FormField.Label = FormFieldLabel;
FormField.Control = FormFieldControl;
FormField.LabelSuffix = FormFieldLabelSuffix;
FormField.Tooltip = FormFieldTooltip;
FormField.Aside = FormFieldAside;
FormField.Description = FormFieldDescription;
FormField.Error = FormFieldError;

export {
  FormField,
  FormFieldAside,
  FormFieldControl,
  FormFieldDescription,
  FormFieldError,
  FormFieldLabel,
  FormFieldLabelSuffix,
  FormFieldTooltip,
};
