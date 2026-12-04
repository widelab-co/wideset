/** ComboBox with a prefix icon: the parent finds the prefix by its type to make room for it. */
import { RiSearchLine } from '@remixicon/react';
import { ComboBox } from '@wideset/react';

const options = [
  { label: 'Poland', value: 'poland' },
  { label: 'USA', value: 'usa' },
];

export default function ComboBoxPrefixed() {
  return (
    <ComboBox options={options} placeholder="Select country" aria-label="Country">
      <ComboBox.Prefix>
        <ComboBox.Icon icon={RiSearchLine} />
      </ComboBox.Prefix>
    </ComboBox>
  );
}
