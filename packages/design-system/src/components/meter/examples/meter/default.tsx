/** The playground's stage: one storage meter composed from its parts, its props set from the rail. */
import { Meter, type MeterProps } from '@wideset/react';

type StageProps = Omit<MeterProps, 'children'>;

export default function MeterDefault(props: Partial<StageProps>) {
  return (
    <div className="w-[20rem] max-w-full">
      <Meter value={64} {...props}>
        <Meter.Header>
          <Meter.Label>Storage</Meter.Label>
          <Meter.Value />
        </Meter.Header>
        <Meter.Track />
        <Meter.Description>64 of 100 GB used</Meter.Description>
      </Meter>
    </div>
  );
}
