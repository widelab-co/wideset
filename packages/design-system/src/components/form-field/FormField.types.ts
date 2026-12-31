import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps, FC, HTMLAttributes, Ref } from 'react';

import type { FieldLabelProps, FieldLabelTooltipProps } from '../field-label/FieldLabel.types';
import type { formFieldVariants } from './FormField.variants';
import type { FormFieldAside } from './FormFieldAside';
import type { FormFieldControl } from './FormFieldControl';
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
    /** Ref to the root `div` or `fieldset`. */
    ref?: Ref<HTMLDivElement | HTMLFieldSetElement>;
  };

export type FormFieldLabelProps = Omit<FieldLabelProps, 'htmlFor'> & {
  /**
   * ID of the control. Leave it out, and the control's `id` too, for a `TextInput`, `Textarea`,
   * `Select`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `TimePicker` or the element inside `FormField.Control` with `asChild`: the first one
   * in the field takes the field's id. Set both or neither: `htmlFor` alone points at nothing. A
   * label with an `id` (for `aria-labelledby` on custom content) gets no `for`.
   */
  htmlFor?: string;
};
export type FormFieldLabelSuffixProps = ComponentProps<'span'>;
export type FormFieldTooltipProps = FieldLabelTooltipProps;
export type FormFieldAsideProps = ComponentProps<'div'>;
export type FormFieldDescriptionProps = Omit<ComponentProps<'span'>, 'id'>;
export type FormFieldErrorProps = Omit<ComponentProps<'span'>, 'id'>;

export type FormFieldControlProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * Hand the field's control id, `aria-describedby` and `aria-invalid` to the one child element:
   * a native input or a custom control. The child's own `id` is kept for the label, and its own
   * `aria-describedby` is kept next to the field's message. Without it, the part is a `div` that
   * holds controls of your own layout, and the Wideset controls inside link to the field
   * themselves.
   */
  asChild?: boolean;
  /** Ref to the rendered `div`, or with `asChild` to the child element. */
  ref?: Ref<HTMLElement>;
};

export type FormFieldWithSubComponents = FC<FormFieldProps> & {
  Label: typeof FormFieldLabel;
  Control: typeof FormFieldControl;
  LabelSuffix: typeof FormFieldLabelSuffix;
  Tooltip: typeof FormFieldTooltip;
  Aside: typeof FormFieldAside;
  Description: typeof FormFieldDescription;
  Error: typeof FormFieldError;
};
