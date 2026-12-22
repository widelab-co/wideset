/**
 * Set `max` to the plan's limit and pass the amount used; the fill and the screen reader value
 * follow it. Keep typical usage neutral so the primary colour stays with the page's main action,
 * and explain in the description what happens at the limit.
 */
import { Meter } from '@wideset/react';

const usage = [
  { label: 'Seats', status: 'neutral', value: 24, max: 40, unit: 'seats assigned' },
  { label: 'Storage', status: 'neutral', value: 64, max: 100, unit: 'GB used' },
  { label: 'API calls this month', status: 'warning', value: 92000, max: 100000, unit: 'calls' },
] as const;

export default function MeterUsageLimits() {
  return (
    <div className="gap-ws-12 flex w-[20rem] max-w-full flex-col">
      {usage.map(({ label, status, value, max, unit }) => (
        <Meter key={label} status={status} value={value} max={max}>
          <Meter.Header>
            <Meter.Label>{label}</Meter.Label>
            <Meter.Value />
          </Meter.Header>
          <Meter.Track />
          <Meter.Description>
            {value.toLocaleString('en-US')} of {max.toLocaleString('en-US')} {unit}
            {status === 'warning' && '. Calls stop at the limit.'}
          </Meter.Description>
        </Meter>
      ))}
    </div>
  );
}
