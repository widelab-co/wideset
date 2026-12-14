import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectOption,
  MultiSelectTrigger,
} from '@wideset/react';

export default function MultiSelectComposed() {
  return (
    <MultiSelect>
      <MultiSelectTrigger>Countries</MultiSelectTrigger>
      <MultiSelectContent shouldUsePrimitive={false}>
        <MultiSelectOption
          option={{ value: 'poland', label: 'Poland' }}
          isSelected
          isDisabled={false}
          onSelect={() => undefined}
        />
      </MultiSelectContent>
    </MultiSelect>
  );
}
