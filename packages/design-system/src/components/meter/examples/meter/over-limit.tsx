/**
 * A value above `max` fills the whole track and keeps its real amount: `formatValue` receives it,
 * and screen readers hear the real percentage instead of 100%. The text here is an amount, so
 * `aria-valuetext` gives screen readers the same one. Use error and say in the description what
 * stopped working.
 */
import { Meter } from '@wideset/react';

export default function MeterOverLimit() {
  return (
    <div className="w-[20rem] max-w-full">
      <Meter status="error" value={120} max={100} aria-valuetext="120 of 100 GB">
        <Meter.Header>
          <Meter.Label>Storage</Meter.Label>
          <Meter.Value formatValue={(value, max) => `${value} of ${max} GB`} />
        </Meter.Header>
        <Meter.Track />
        <Meter.Description>20 GB over your plan. Uploads are paused.</Meter.Description>
      </Meter>
    </div>
  );
}
