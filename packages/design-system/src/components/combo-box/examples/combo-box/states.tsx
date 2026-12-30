/**
 * Typing filters the list and highlights the matching part of each option; when nothing matches, a
 * message takes its place. With `allowCustomValue` the typed text becomes the value even when no
 * option matches. A disabled combo box cannot be opened, typed into or cleared, and is skipped by the
 * keyboard.
 */
import { ComboBox } from '@wideset/react';

const CITIES = [
  { value: 'lisbon', label: 'Lisbon' },
  { value: 'berlin', label: 'Berlin' },
  { value: 'warsaw', label: 'Warsaw' },
  { value: 'amsterdam', label: 'Amsterdam' },
];

export default function ComboBoxStates() {
  return (
    <div className="gap-ws-12 flex flex-col">
      <ComboBox options={CITIES} placeholder="Select a city" />
      <ComboBox options={CITIES} defaultValue="lisbon" />
      <ComboBox options={CITIES} placeholder="Select a city" disabled />
    </div>
  );
}
