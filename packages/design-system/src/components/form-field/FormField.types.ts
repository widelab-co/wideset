import type { VariantProps } from 'class-variance-authority';
import type { ForwardRefExoticComponent, HTMLAttributes, RefAttributes } from 'react';

import type { FieldLabelProps, FieldLabelTooltipProps } from '../field-label/FieldLabel.types';
import type { formFieldVariants } from './FormField.variants';
import type { FormFieldAside } from './FormFieldAside';
import type { FormFieldDescription } from './FormFieldDescription';
import type { FormFieldError } from './FormFieldError';
import type { FormFieldLabel } from './FormFieldLabel';
import type { FormFieldLabelSuffix } from './FormFieldLabelSuffix';
import type { FormFieldTooltip } from './FormFieldTooltip';

/** A labeled field wrapper with helper and validation text. */
export type FormFieldProps = HTMLAttributes<HTMLDivElement | HTMLFieldSetElement> &
  VariantProps<typeof formFieldVariants> & {
    /** Shows `FormField.Error` in place of `FormField.Description` and marks the control invalid. */
    invalid?: boolean;
    /** Use a fieldset for a group of related controls. Defaults to div. */
    WrapperComponent?: 'div' | 'fieldset';
  };

export type FormFieldLabelProps = Omit<FieldLabelProps, 'htmlFor'> & {
  /** ID of the control. Leave it out for a TextInput without its own `id`: it takes the field's. */
  htmlFor?: string;
};
export type FormFieldLabelSuffixProps = HTMLAttributes<HTMLSpanElement>;
export type FormFieldTooltipProps = FieldLabelTooltipProps;
export type FormFieldAsideProps = HTMLAttributes<HTMLDivElement>;
export type FormFieldDescriptionProps = Omit<HTMLAttributes<HTMLSpanElement>, 'id'>;
export type FormFieldErrorProps = Omit<HTMLAttributes<HTMLSpanElement>, 'id'>;

export type FormFieldWithSubComponents = ForwardRefExoticComponent<
  FormFieldProps & RefAttributes<HTMLDivElement | HTMLFieldSetElement>
> & {
  Label: typeof FormFieldLabel;
  LabelSuffix: typeof FormFieldLabelSuffix;
  Tooltip: typeof FormFieldTooltip;
  Aside: typeof FormFieldAside;
  Description: typeof FormFieldDescription;
  Error: typeof FormFieldError;
};
