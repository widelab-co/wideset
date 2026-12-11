/** Set `label={null}` when a control already has a label and still needs a hint or validation. */
import { Checkbox, FormField } from '@wideset/react';

export default function FormFieldSelfLabelledControl() {
  return (
    <FormField label={null} helperText="You can unsubscribe at any time.">
      <Checkbox label="Email me product updates" />
    </FormField>
  );
}
