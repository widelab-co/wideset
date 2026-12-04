/** Select with its own trigger and list: the parent picks its composed layout by the parts' type. */
import { Select } from '@wideset/react';

export default function SelectComposed() {
  return (
    <Select defaultValue="poland">
      <Select.Trigger aria-label="Country">
        <Select.Value placeholder="Select country" />
      </Select.Trigger>
      <Select.Content>
        <Select.Option value="poland">Poland</Select.Option>
        <Select.Option value="usa">USA</Select.Option>
      </Select.Content>
    </Select>
  );
}
