// TODO(custom): a field with its button beside it under one label; TextInput's own button sits inside the field as ghost text.
import { FormField, TextInput, type TextInputProps } from '@wideset/react';
import type { ReactNode } from 'react';

type FieldWithActionProps = Omit<TextInputProps, 'size' | 'children'> & {
  /** The button that acts on the field's value. */
  action: ReactNode;
};

/**
 * A text field and the button that acts on it, on one row.
 */
export function FieldWithAction({ action, ...input }: FieldWithActionProps) {
  return (
    <FormField.Control className="gap-ws-5 flex">
      <TextInput size="sm" className="min-w-0 flex-1" {...input} />
      {action}
    </FormField.Control>
  );
}
