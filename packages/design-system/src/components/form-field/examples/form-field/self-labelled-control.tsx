/** A control with its own label can still get a hint or validation message from FormField. */
import { Checkbox, FormField } from '@wideset/react';

export default function FormFieldSelfLabelledControl() {
  return (
    <FormField>
      <Checkbox label="Email me product updates" />
      <FormField.Description>You can unsubscribe at any time.</FormField.Description>
    </FormField>
  );
}
