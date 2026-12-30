import { Button, FormField, Select, TextInput, Tile } from '@wideset/react';
import { type SyntheticEvent, useEffect, useId, useRef, useState } from 'react';

import { type BillingDetails as Details, countries, countryName } from './data';

type Field = keyof Details;

/** What a field's error says when it is left empty. */
const REQUIRED: Partial<Record<Field, string>> = {
  company: 'Enter the company name.',
  vatNumber: 'Enter the VAT number.',
  address: 'Enter the street address.',
  city: 'Enter the city.',
  postalCode: 'Enter the postal code.',
};

type BillingDetailsProps = {
  details: Details;
  onChange: (details: Details) => void;
};

/**
 * Who the invoice is made out to: read back on one tile, with Edit opening the fields in its
 * place. The fields work on a copy, so Cancel leaves the saved details alone; Save checks the
 * required ones and moves focus to the first that is empty.
 */
export function BillingDetails({ details, onChange }: BillingDetailsProps) {
  const id = useId();
  const [draft, setDraft] = useState<Details | null>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const wasEditing = useRef(false);
  const editing = draft !== null;

  // Focus follows the switch: into the first field when the fields open, back to Edit when they
  // close, so a keyboard user is never dropped at the top of the page.
  useEffect(() => {
    if (editing) firstField.current?.focus();
    else if (wasEditing.current) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  if (!draft) {
    return (
      <Tile
        title={details.company}
        description={`${details.address}, ${details.city} ${details.postalCode}, ${countryName(details.country)}. VAT ${details.vatNumber}.`}
      >
        <Button
          size="sm"
          variant="secondary"
          preset="border"
          ref={editButton}
          aria-label="Edit billing details"
          onClick={() => setDraft(details)}
        >
          Edit
        </Button>
      </Tile>
    );
  }

  const close = () => {
    setDraft(null);
    setErrors({});
  };

  const save = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const empty = (Object.keys(REQUIRED) as Field[]).filter((field) => !draft[field].trim());
    setErrors(Object.fromEntries(empty.map((field) => [field, REQUIRED[field]])));
    if (empty.length) return document.getElementById(`${id}-${empty[0]}`)?.focus();
    onChange(draft);
    close();
  };

  /** What every text field shares: its id, value, change handler and error look. */
  const text = (field: Field) => ({
    id: `${id}-${field}`,
    name: field,
    size: 'sm' as const,
    required: field in REQUIRED,
    value: draft[field],
    variant: errors[field] ? ('danger' as const) : ('primary' as const),
    onChange: (event: { target: { value: string } }) => {
      setDraft({ ...draft, [field]: event.target.value });
      setErrors({ ...errors, [field]: undefined });
    },
  });

  return (
    <form noValidate onSubmit={save} className="gap-ws-11 flex flex-col">
      <div className="gap-ws-9 grid grid-cols-2 items-start">
        <FormField invalid={Boolean(errors.company)}>
          <FormField.Label htmlFor={`${id}-company`}>Company</FormField.Label>
          <TextInput {...text('company')} ref={firstField} autoComplete="organization" />
          <FormField.Error>{errors.company}</FormField.Error>
        </FormField>
        <FormField invalid={Boolean(errors.vatNumber)}>
          <FormField.Label htmlFor={`${id}-vatNumber`}>VAT number</FormField.Label>
          <TextInput {...text('vatNumber')} autoComplete="off" placeholder="GB 123 4567 89" />
          <FormField.Error>{errors.vatNumber}</FormField.Error>
        </FormField>
      </div>
      <FormField invalid={Boolean(errors.address)}>
        <FormField.Label htmlFor={`${id}-address`}>Address</FormField.Label>
        <TextInput {...text('address')} autoComplete="street-address" />
        <FormField.Error>{errors.address}</FormField.Error>
      </FormField>
      <div className="gap-ws-9 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,2fr)] items-start">
        <FormField invalid={Boolean(errors.city)}>
          <FormField.Label htmlFor={`${id}-city`}>City</FormField.Label>
          <TextInput {...text('city')} autoComplete="address-level2" />
          <FormField.Error>{errors.city}</FormField.Error>
        </FormField>
        <FormField invalid={Boolean(errors.postalCode)}>
          <FormField.Label htmlFor={`${id}-postalCode`}>Postal code</FormField.Label>
          <TextInput {...text('postalCode')} autoComplete="postal-code" />
          <FormField.Error>{errors.postalCode}</FormField.Error>
        </FormField>
        <FormField>
          <FormField.Label htmlFor={`${id}-country`}>Country</FormField.Label>
          <Select
            id={`${id}-country`}
            name="country"
            size="sm"
            className="w-full"
            options={countries}
            value={draft.country}
            onValueChange={(country) => setDraft({ ...draft, country })}
          />
        </FormField>
      </div>
      <div className="gap-ws-5 flex justify-end">
        <Button size="sm" variant="secondary" preset="ghost" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" size="sm" variant="secondary" preset="border">
          Save details
        </Button>
      </div>
    </form>
  );
}
