/** Use a short label and show any instructions the user needs before typing. */
import { FormField, type FormFieldProps, TextInput } from '@wideset/react';

export default function FormFieldDefault(
  props: Pick<FormFieldProps, 'variant' | 'WrapperComponent'>,
) {
  return (
    <FormField className="w-[20rem] max-w-full" {...props}>
      <FormField.Label>Billing email</FormField.Label>
      <TextInput type="email" placeholder="name@company.com" />
      <FormField.Description>We send receipts here.</FormField.Description>
    </FormField>
  );
}
