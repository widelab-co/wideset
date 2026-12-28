// TODO(custom): avatar upload (Change, Remove) composed by hand.
import { Avatar, Button, FormField, Select, TextInput } from '@wideset/react';
import { useEffect, useRef } from 'react';

import { currencies, type FieldErrors, type GeneralValues, timeZones, workspace } from './data';
import { SectionHeader } from './section-header';

/** The workspace's logo, name, address and defaults; saved with the save bar. */
export function WorkspaceSection({
  values,
  errors,
  onChange,
}: {
  values: GeneralValues;
  errors: FieldErrors;
  onChange: (patch: Partial<GeneralValues>) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  // Object URLs made for picked files, released when the section goes.
  const objectUrls = useRef<string[]>([]);
  useEffect(() => {
    const urls = objectUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  return (
    <section aria-labelledby="settings-workspace-title" className="gap-ws-12 flex flex-col">
      <SectionHeader id="settings-workspace-title" title="Workspace" />

      <div className="gap-ws-11 flex flex-col">
        <FormField>
          <FormField.Label id="settings-logo-label">Logo</FormField.Label>
          <FormField.Control asChild>
            <div
              role="group"
              aria-labelledby="settings-logo-label"
              className="gap-ws-9 flex items-center"
            >
              {values.logo ? (
                <Avatar
                  shape="square"
                  size="xl"
                  src={values.logo}
                  alt={`${values.name} logo`}
                  initials={workspace.initials}
                />
              ) : (
                <Avatar
                  shape="square"
                  size="xl"
                  initials={workspace.initials}
                  color={workspace.color}
                />
              )}
              <div className="gap-ws-5 flex">
                <Button
                  id="settings-logo"
                  size="sm"
                  variant="secondary"
                  preset="border"
                  onClick={() => fileInput.current?.click()}
                >
                  {values.logo ? 'Change logo' : 'Upload logo'}
                </Button>
                {values.logo && (
                  <Button
                    size="sm"
                    variant="secondary"
                    preset="ghost"
                    onClick={() => onChange({ logo: null })}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const url = URL.createObjectURL(file);
                  objectUrls.current.push(url);
                  onChange({ logo: url });
                  event.target.value = '';
                }}
              />
            </div>
          </FormField.Control>
          <FormField.Description>
            On invoices and e-mails to customers. Square, 256 px or more.
          </FormField.Description>
        </FormField>

        <FormField invalid={Boolean(errors.name)}>
          <FormField.Label htmlFor="settings-name">Name</FormField.Label>
          <TextInput
            id="settings-name"
            size="sm"
            required
            autoComplete="organization"
            variant={errors.name ? 'danger' : 'primary'}
            value={values.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
          <FormField.Error>{errors.name}</FormField.Error>
        </FormField>

        <FormField invalid={Boolean(errors.slug)}>
          <FormField.Label htmlFor="settings-slug">URL</FormField.Label>
          <TextInput
            id="settings-slug"
            size="sm"
            required
            autoComplete="off"
            spellCheck={false}
            variant={errors.slug ? 'danger' : 'primary'}
            value={values.slug}
            onChange={(event) =>
              onChange({ slug: event.target.value.toLowerCase().replace(/\s+/g, '-') })
            }
          >
            <TextInput.Prefix>orbit.app/</TextInput.Prefix>
            <TextInput.Input />
          </TextInput>
          <FormField.Description>Changing it breaks links people have saved.</FormField.Description>
          <FormField.Error>{errors.slug}</FormField.Error>
        </FormField>

        <FormField>
          <FormField.Label htmlFor="settings-currency">Currency</FormField.Label>
          <Select
            id="settings-currency"
            size="sm"
            className="w-full"
            options={currencies}
            value={values.currency}
            onValueChange={(currency) => onChange({ currency })}
          />
          <FormField.Description>New deals and revenue reports use it.</FormField.Description>
        </FormField>

        <FormField>
          <FormField.Label htmlFor="settings-timeZone">Time zone</FormField.Label>
          <Select
            id="settings-timeZone"
            size="sm"
            className="w-full"
            hasSearch
            options={timeZones}
            value={values.timeZone}
            onValueChange={(timeZone) => onChange({ timeZone })}
          />
          <FormField.Description>Reports and the Monday digest follow it.</FormField.Description>
        </FormField>
      </div>
    </section>
  );
}
