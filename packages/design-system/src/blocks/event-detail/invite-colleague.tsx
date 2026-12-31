import { Button, FormField, TextInput } from '@wideset/react';
import { type SyntheticEvent, useId, useState } from 'react';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Bringing someone along: one e-mail field and Send. It checks the address on Send, says what is
 * wrong under the field, and empties itself once the invitation is out, so a second one can follow.
 */
export function InviteColleague({ onInvite }: { onInvite: (email: string) => void }) {
  const fieldId = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();

  const submit = (formEvent: SyntheticEvent) => {
    formEvent.preventDefault();
    const value = email.trim();
    if (!value) return setError('Enter their e-mail address.');
    if (!EMAIL.test(value)) return setError('Enter a full address, like name@company.com.');
    setError(undefined);
    setEmail('');
    onInvite(value);
  };

  return (
    <form noValidate onSubmit={submit} className="gap-ws-7 flex flex-col items-start">
      <FormField className="w-full" invalid={Boolean(error)}>
        <FormField.Label htmlFor={fieldId}>Their e-mail</FormField.Label>
        <TextInput
          id={fieldId}
          size="sm"
          type="email"
          autoComplete="off"
          placeholder="name@company.com"
          variant={error ? 'danger' : 'primary'}
          value={email}
          onChange={(changeEvent) => {
            setEmail(changeEvent.target.value);
            if (error) setError(undefined);
          }}
        />
        <FormField.Description>They get their own invitation from the hosts.</FormField.Description>
        <FormField.Error>{error}</FormField.Error>
      </FormField>
      <Button type="submit" variant="secondary" preset="border" size="sm">
        Send invitation
      </Button>
    </form>
  );
}
