import { RiLayoutGridLine, RiListCheck } from '@remixicon/react';
import { SegmentedControl } from '@wideset/react';

export default function SegmentedControlIconOnly() {
  return (
    <SegmentedControl defaultValue="list">
      <SegmentedControl.Item value="list" aria-label="List">
        <SegmentedControl.Icon icon={RiListCheck} />
      </SegmentedControl.Item>
      <SegmentedControl.Item value="grid" aria-label="Grid">
        <SegmentedControl.Icon icon={RiLayoutGridLine} />
      </SegmentedControl.Item>
    </SegmentedControl>
  );
}
