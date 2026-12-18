import { createContext, useContext, useEffect } from 'react';

export type FormFieldParts = {
  label?: string | true;
  description?: string;
  error?: string;
};

type FormFieldPartContextValue = {
  registerPart: <Part extends keyof FormFieldParts>(
    part: Part,
    value: FormFieldParts[Part],
  ) => () => void;
  controlId?: string;
  hasError: boolean;
};

const FormFieldPartsContext = createContext<FormFieldPartContextValue | null>(null);

export const FormFieldPartsProvider = FormFieldPartsContext.Provider;

export function useFormFieldPart<Part extends keyof FormFieldParts>(
  part: Part,
  value: FormFieldParts[Part],
) {
  const field = useContext(FormFieldPartsContext);
  if (!field) throw new Error('useFormFieldPart must be used within a <FormField>.');

  const { registerPart } = field;
  useEffect(() => {
    if (value !== undefined) return registerPart(part, value);
  }, [part, registerPart, value]);

  return field;
}
