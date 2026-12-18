/**
 * The bar spans its container and carries a label, the value and a description, so it suits a
 * billing or settings page. The circle is a compact ring for a table row or a sidebar. It has no
 * label or description, so its `aria-label` names it and, when the status is not neutral, says
 * what the colour means. Both are announced as a meter, not as progress.
 */
import { Meter } from '@wideset/react';

export default function MeterTypes() {
  return (
    <div className="gap-ws-12 flex w-[20rem] max-w-full flex-col">
      <Meter type="bar" value={64}>
        <Meter.Header>
          <Meter.Label>Storage</Meter.Label>
          <Meter.Value />
        </Meter.Header>
        <Meter.Track />
        <Meter.Description>64 of 100 GB used</Meter.Description>
      </Meter>
      <Meter
        type="circle"
        status="warning"
        value={92}
        aria-label="API calls, close to the monthly limit"
      >
        <Meter.Value />
        <Meter.Track />
      </Meter>
    </div>
  );
}
