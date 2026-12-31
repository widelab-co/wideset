import { RiLayoutGridLine, RiListCheck } from '@remixicon/react';
import { SegmentedControl, SegmentedControlIcon, SegmentedControlItem } from '@wideset/react';

const Translated = () => 'Grid';

export default function SegmentedControlIcons() {
  return (
    <SegmentedControl defaultValue="list">
      <SegmentedControlItem value="list" aria-label="List" icon={<RiListCheck />} />
      <SegmentedControlItem value="grid" aria-label="Grid view">
        <SegmentedControlIcon icon={RiLayoutGridLine} />
        <Translated />
      </SegmentedControlItem>
      <SegmentedControlItem value="map" aria-label="Map">
        <SegmentedControlIcon icon={RiLayoutGridLine} />
      </SegmentedControlItem>
    </SegmentedControl>
  );
}
