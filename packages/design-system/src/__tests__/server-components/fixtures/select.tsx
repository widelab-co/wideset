import { Select, SelectContent, SelectOption, SelectTrigger, SelectValue } from '@wideset/react';

export default function SelectComposed() {
  return (
    <Select defaultValue="poland">
      <SelectTrigger aria-label="Country">
        <SelectValue placeholder="Select country" />
      </SelectTrigger>
      <SelectContent>
        <SelectOption value="poland">Poland</SelectOption>
        <SelectOption value="usa">USA</SelectOption>
      </SelectContent>
    </Select>
  );
}
