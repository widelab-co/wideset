import { FormField, TextInput } from '@wideset/react';

import { account, type FieldErrors, type GeneralValues } from './data';
import { SectionHeader } from './section-header';

/** The signed-in user's name and e-mail, saved with the save bar; the role is read-only. */
export function ProfileSection({
  values,
  errors,
  onChange,
}: {
  values: GeneralValues;
  errors: FieldErrors;
  onChange: (patch: Partial<GeneralValues>) => void;
}) {
  return (
    <section aria-labelledby="settings-profile-title" className="gap-ws-12 flex flex-col">
      <SectionHeader id="settings-profile-title" title="Your profile" />

      <div className="gap-ws-11 flex flex-col">
        <FormField invalid={Boolean(errors.fullName)}>
          <FormField.Label htmlFor="settings-fullName">Full name</FormField.Label>
          <TextInput
            id="settings-fullName"
            size="sm"
            required
            autoComplete="name"
            variant={errors.fullName ? 'danger' : 'primary'}
            value={values.fullName}
            onChange={(event) => onChange({ fullName: event.target.value })}
          />
          <FormField.Error>{errors.fullName}</FormField.Error>
        </FormField>

        <FormField invalid={Boolean(errors.email)}>
          <FormField.Label htmlFor="settings-email">E-mail</FormField.Label>
          <TextInput
            id="settings-email"
            type="email"
            size="sm"
            required
            autoComplete="email"
            variant={errors.email ? 'danger' : 'primary'}
            value={values.email}
            onChange={(event) => onChange({ email: event.target.value })}
          />
          <FormField.Description>
            You sign in with it, and notifications go here.
          </FormField.Description>
          <FormField.Error>{errors.email}</FormField.Error>
        </FormField>

        <FormField>
          <FormField.Label htmlFor="settings-role">Role</FormField.Label>
          <TextInput id="settings-role" size="sm" disabled readOnly value={account.role} />
          <FormField.Description>Only another owner can change your role.</FormField.Description>
        </FormField>
      </div>
    </section>
  );
}
