/** MultiSelect with its own trigger and list: the parent picks its composed layout by the parts' type. */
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
