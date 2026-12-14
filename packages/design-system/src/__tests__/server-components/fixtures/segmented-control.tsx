import { RiLayoutGridLine, RiListCheck } from '@remixicon/react';
import { SegmentedControl, SegmentedControlIcon, SegmentedControlItem } from '@wideset/react';

export default function SegmentedControlIconOnly() {
  return (
    <SegmentedControl defaultValue="list">
      <SegmentedControlItem value="list" aria-label="List">
        <SegmentedControlIcon icon={RiListCheck} />
      </SegmentedControlItem>
      <SegmentedControlItem value="grid" aria-label="Grid">
        <SegmentedControlIcon icon={RiLayoutGridLine} />
      </SegmentedControlItem>
    </SegmentedControl>
  );
}
