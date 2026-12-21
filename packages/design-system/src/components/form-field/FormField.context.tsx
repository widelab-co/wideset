import * as React from 'react';

export type FormFieldContextValue = {
  invalid: boolean;
  labelFor?: string;
  descriptionId: string;
  errorId: string;
};

const FormFieldContext = React.createContext<FormFieldContextValue | null>(null);

export const FormFieldProvider = FormFieldContext.Provider;

export function useFormFieldContext(): FormFieldContextValue {
  const field = React.useContext(FormFieldContext);
  if (!field) throw new Error('useFormFieldContext must be used within a <FormField>');
  return field;
}

export type FormFieldControlContextValue = {
  helperTextId?: string;
  invalid: boolean;
  controlId?: string;
};

type FormFieldControlAria = Pick<React.AriaAttributes, 'aria-describedby' | 'aria-invalid'>;

const FormFieldControlContext = React.createContext<FormFieldControlContextValue | null>(null);

export const FormFieldControlProvider = FormFieldControlContext.Provider;

/** Stops the enclosing FormField from linking the controls inside: group items, popups. */
export const FormFieldControlReset = ({ children }: { children?: React.ReactNode }) => (
  <FormFieldControlContext.Provider value={null}>{children}</FormFieldControlContext.Provider>
);

/**
 * The control's own `aria-describedby` and `aria-invalid` merged with the enclosing FormField's:
 * its helper or error text id added once, and `aria-invalid` true while the field is invalid.
 * Keys that end up `undefined` are left out, so spreading the result never clears a default.
 */
export function useFormFieldControl(own: FormFieldControlAria): FormFieldControlAria {
  return mergeFormFieldAria(own, React.useContext(FormFieldControlContext));
}

/** The control's own id, or the id the enclosing FormField's label points at. */
export function useFormFieldControlId(ownId?: string): string | undefined {
  const field = React.useContext(FormFieldControlContext);
  return ownId ?? field?.controlId;
}

export function mergeFormFieldAria(
  own: FormFieldControlAria,
  field: FormFieldControlContextValue | null,
): FormFieldControlAria {
  const ids = new Set(own['aria-describedby']?.split(/\s+/).filter(Boolean));
  if (field?.helperTextId) ids.add(field.helperTextId);
  const invalid = field?.invalid ? true : own['aria-invalid'];

  return {
    ...(ids.size > 0 && { 'aria-describedby': [...ids].join(' ') }),
    ...(invalid !== undefined && { 'aria-invalid': invalid }),
  };
}
