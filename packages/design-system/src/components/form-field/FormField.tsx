import type { Ref } from 'react';
import { forwardRef, useCallback, useMemo, useState } from 'react';
import { cn } from 'src/lib/utils';

import { FormFieldControlProvider } from './FormField.context';
import type { FormFieldProps, FormFieldWithSubComponents } from './FormField.types';
import { formFieldVariants } from './FormField.variants';
import { FormFieldAside } from './FormFieldAside';
import { FormFieldDescription } from './FormFieldDescription';
import { FormFieldError } from './FormFieldError';
import { FormFieldLabel } from './FormFieldLabel';
import { FormFieldLabelSuffix } from './FormFieldLabelSuffix';
import type { FormFieldParts } from './FormFieldParts.context';
import { FormFieldPartsProvider } from './FormFieldParts.context';
import { FormFieldTooltip } from './FormFieldTooltip';

const FormField = forwardRef<HTMLDivElement | HTMLFieldSetElement, FormFieldProps>(
  ({ children, variant, WrapperComponent: Root = 'div', className, ...props }, ref) => {
    const [parts, setParts] = useState<FormFieldParts>({});
    const [controlId, setControlId] = useState<string>();

    const registerPart = useCallback(
      <Part extends keyof FormFieldParts>(part: Part, value: FormFieldParts[Part]) => {
        setParts((current) => ({ ...current, [part]: value }));
        return () => {
          setParts((current) =>
            current[part] === value ? { ...current, [part]: undefined } : current,
          );
        };
      },
      [],
    );

    const registerControlId = useCallback((id: string) => {
      setControlId(id);
      return () => setControlId((current) => (current === id ? undefined : current));
    }, []);

    const canLinkLabel = Root !== 'fieldset';
    const helperTextId = parts.error ?? parts.description;
    const hasError = parts.error !== undefined;
    const label = parts.label;

    const control = useMemo(
      () => ({
        helperTextId,
        invalid: hasError,
        controlId: canLinkLabel && typeof label === 'string' ? label : undefined,
        registerControlId: canLinkLabel && label === true ? registerControlId : undefined,
      }),
      [canLinkLabel, hasError, helperTextId, label, registerControlId],
    );
    const composition = useMemo(
      () => ({ registerPart, controlId: canLinkLabel ? controlId : undefined, hasError }),
      [canLinkLabel, controlId, hasError, registerPart],
    );

    return (
      <FormFieldPartsProvider value={composition}>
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
      </FormFieldPartsProvider>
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
