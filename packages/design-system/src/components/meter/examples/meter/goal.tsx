/**
 * A goal is a measurement too: nothing is running, the amount just grows. Keep it neutral on the
 * way and switch to success once it is reached. Above the goal the fill stays full and the value
 * shows the real share, here 105%.
 */
import { Meter } from '@wideset/react';

const formatUsd = (amount: number) =>
  amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const campaigns = [
  { label: 'Library fund', raised: 7400, goal: 10000 },
  { label: 'Community garden', raised: 10500, goal: 10000 },
];

export default function MeterGoal() {
  return (
    <div className="gap-ws-12 flex w-[20rem] max-w-full flex-col">
      {campaigns.map(({ label, raised, goal }) => (
        <Meter
          key={label}
          status={raised >= goal ? 'success' : 'neutral'}
          value={raised}
          max={goal}
        >
          <Meter.Header>
            <Meter.Label>{label}</Meter.Label>
            <Meter.Value />
          </Meter.Header>
          <Meter.Track />
          <Meter.Description>
            {formatUsd(raised)} raised of {formatUsd(goal)}
          </Meter.Description>
        </Meter>
      ))}
    </div>
  );
}
