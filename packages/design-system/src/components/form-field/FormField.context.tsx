import * as React from 'react';

export type FormFieldControlContextValue = {
  helperTextId?: string;
  invalid: boolean;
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
 * its helper or error text id added once, and `aria-invalid` true while an error shows.
 * Keys that end up `undefined` are left out, so spreading the result never clears a default.
 */
export function useFormFieldControl(own: FormFieldControlAria): FormFieldControlAria {
  return mergeFormFieldAria(own, React.useContext(FormFieldControlContext));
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
