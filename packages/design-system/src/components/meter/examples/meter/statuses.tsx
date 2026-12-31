/**
 * The application sets the status by its own thresholds, depending on whether more is good or
 * bad. A quota goes from neutral to warning near the limit and to error over it; a goal goes from
 * neutral to success once it is reached. Warning, success and error add an icon to the
 * description, so colour is not the only signal.
 */
import { Meter } from '@wideset/react';

const readings = [
  { status: 'neutral', label: 'Storage', value: 40, description: '40 of 100 GB used' },
  {
    status: 'warning',
    label: 'API calls',
    value: 92,
    description: '92,000 of 100,000 calls. Calls stop at the limit.',
  },
  {
    status: 'error',
    label: 'Seats',
    value: 100,
    description: 'All 40 seats taken. Add more to invite.',
  },
  { status: 'success', label: 'Raised', value: 100, description: 'Goal of $10,000 reached' },
] as const;

export default function MeterStatuses() {
  return (
    <div className="gap-ws-12 flex w-[20rem] max-w-full flex-col">
      {readings.map(({ status, label, value, description }) => (
        <Meter key={status} status={status} value={value}>
          <Meter.Header>
            <Meter.Label>{label}</Meter.Label>
            <Meter.Value />
          </Meter.Header>
          <Meter.Track />
          <Meter.Description>{description}</Meter.Description>
        </Meter>
      ))}
    </div>
  );
}
