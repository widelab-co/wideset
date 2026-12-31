/**
 * A native input or a control of your own connects to the label and messages through
 * `FormField.Control` with `asChild`.
 */
import { FormField } from '@wideset/react';

export default function FormFieldCustomControl() {
  return (
    <FormField className="w-[20rem] max-w-full">
      <FormField.Label>Brand colour</FormField.Label>
      <FormField.Control asChild>
        <input type="color" defaultValue="#3b5bdb" />
      </FormField.Control>
      <FormField.Description>Used for buttons and links in your emails.</FormField.Description>
    </FormField>
  );
}
