/** Set required on the control for validation. Use an error message to tell the user how to fix the value. */
import { FormField, TextInput } from '@wideset/react';

export default function FormFieldStates() {
  return (
    <div className="gap-ws-11 flex w-[20rem] max-w-full flex-col">
      <FormField>
        <FormField.Label required>Billing email</FormField.Label>
        <TextInput type="email" placeholder="name@company.com" required />
        <FormField.Description>We send receipts here.</FormField.Description>
      </FormField>
      <FormField>
        <FormField.Label required>Billing email</FormField.Label>
        <TextInput type="email" placeholder="name@company.com" variant="danger" required />
        <FormField.Error>Enter an email address like name@company.com.</FormField.Error>
      </FormField>
      <FormField>
        <FormField.Label>Workspace slug</FormField.Label>
        <TextInput placeholder="northwind" />
        <FormField.Description>
          Changing this slug breaks existing workspace links.
        </FormField.Description>
      </FormField>
    </div>
  );
}
