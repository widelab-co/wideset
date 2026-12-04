import { MultiSelect } from '@wideset/react';

export default function MultiSelectComposed() {
  return (
    <MultiSelect>
      <MultiSelect.Trigger>Countries</MultiSelect.Trigger>
      <MultiSelect.Content shouldUsePrimitive={false}>
        <MultiSelect.Option
          option={{ value: 'poland', label: 'Poland' }}
          isSelected
          isDisabled={false}
          onSelect={() => undefined}
        />
      </MultiSelect.Content>
    </MultiSelect>
  );
}
