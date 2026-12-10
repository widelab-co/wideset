import { RiSearchLine } from '@remixicon/react';
import { ComboBox, ComboBoxIcon, ComboBoxPrefix } from '@wideset/react';

const options = [
  { label: 'Poland', value: 'poland' },
  { label: 'USA', value: 'usa' },
];

export default function ComboBoxPrefixed() {
  return (
    <ComboBox options={options} placeholder="Select country" aria-label="Country">
      <ComboBoxPrefix>
        <ComboBoxIcon icon={RiSearchLine} />
      </ComboBoxPrefix>
    </ComboBox>
  );
}
