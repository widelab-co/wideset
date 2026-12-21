import type { Ref } from 'react';
import { forwardRef, useId, useMemo } from 'react';
import { cn } from 'src/lib/utils';

import { FormFieldControlProvider, FormFieldProvider } from './FormField.context';
import type { FormFieldProps, FormFieldWithSubComponents } from './FormField.types';
import { formFieldVariants } from './FormField.variants';
import { FormFieldAside } from './FormFieldAside';
import { FormFieldDescription } from './FormFieldDescription';
import { FormFieldError } from './FormFieldError';
import { FormFieldLabel } from './FormFieldLabel';
import { FormFieldLabelSuffix } from './FormFieldLabelSuffix';
import { FormFieldTooltip } from './FormFieldTooltip';

const FormField = forwardRef<HTMLDivElement | HTMLFieldSetElement, FormFieldProps>(
  (
    { children, variant, invalid = false, WrapperComponent: Root = 'div', className, ...props },
    ref,
  ) => {
    const baseId = useId();
    const controlId = Root === 'fieldset' ? undefined : `${baseId}-control`;
    const descriptionId = `${baseId}-description`;
    const errorId = `${baseId}-error`;

    const field = useMemo(
      () => ({ invalid, labelFor: controlId, descriptionId, errorId }),
      [controlId, descriptionId, errorId, invalid],
    );
    const control = useMemo(
      () => ({ helperTextId: invalid ? errorId : descriptionId, invalid, controlId }),
      [controlId, descriptionId, errorId, invalid],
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
  },
) as FormFieldWithSubComponents;

FormField.displayName = 'FormField';

FormField.Label = FormFieldLabel;
FormField.LabelSuffix = FormFieldLabelSuffix;
FormField.Tooltip = FormFieldTooltip;
FormField.Aside = FormFieldAside;
FormField.Description = FormFieldDescription;
FormField.Error = FormFieldError;

export {
  FormField,
  FormFieldAside,
  FormFieldDescription,
  FormFieldError,
  FormFieldLabel,
  FormFieldLabelSuffix,
  FormFieldTooltip,
};
