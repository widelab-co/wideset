import { Meter } from '@wideset/react';

import { playground, type Values } from '../lib/playground-kit';

type Reading = { label: string; value: number; description: string; standaloneName: string };

const READINGS: Record<string, Reading> = {
  neutral: {
    label: 'Storage',
    value: 64,
    description: '64 of 100 GB used',
    standaloneName: 'Storage',
  },
  warning: {
    label: 'API calls',
    value: 92,
    description: '92,000 of 100,000 calls. Calls stop at the limit.',
    standaloneName: 'API calls, close to the monthly limit',
  },
  error: {
    label: 'Storage',
    value: 120,
    description: '20 GB over your plan. Uploads are paused.',
    standaloneName: 'Storage, over the plan limit',
  },
  success: {
    label: 'Raised',
    value: 100,
    description: 'Goal of $10,000 reached',
    standaloneName: 'Raised, goal reached',
  },
};

const reading = (v: Values) => READINGS[String(v.status)] ?? READINGS.neutral;

const isBarWithParts = (v: Values) => v.type === 'bar' && Boolean(v.label);
const isCircleWithValue = (v: Values) => v.type === 'circle' && Boolean(v.label);

/** Type and status come from `MeterProps`; this file adds a reading per status and the parts. */
export default playground({
  from: 'MeterProps',
  content: [{ key: 'label', label: 'Text', type: 'switch', default: true }],
  render: (v, { props }) => {
    const { label, value, description, standaloneName } = reading(v);
    return (
      <div className={v.type === 'bar' ? 'w-[20rem] max-w-full' : undefined}>
        {isBarWithParts(v) ? (
          <Meter {...props()} value={value}>
            <Meter.Header>
              <Meter.Label>{label}</Meter.Label>
              <Meter.Value />
            </Meter.Header>
            <Meter.Track />
            <Meter.Description>{description}</Meter.Description>
          </Meter>
        ) : isCircleWithValue(v) ? (
          <Meter {...props()} value={value} aria-label={standaloneName}>
            <Meter.Value />
            <Meter.Track />
          </Meter>
        ) : (
          <Meter {...props()} value={value} aria-label={standaloneName} />
        )}
      </div>
    );
  },
  code: (v, { attrs }) => {
    const { label, value, description, standaloneName } = reading(v);
    const props = [...attrs().trim().split(' '), `value={${value}}`].filter(Boolean);
    const open = `<Meter ${[...props, `aria-label="${standaloneName}"`].join(' ')}`;
    if (isCircleWithValue(v)) {
      return [`${open}>`, '  <Meter.Value />', '  <Meter.Track />', '</Meter>'].join('\n');
    }
    if (!isBarWithParts(v)) return `${open} />`;
    return [
      `<Meter ${props.join(' ')}>`,
      '  <Meter.Header>',
      `    <Meter.Label>${label}</Meter.Label>`,
      '    <Meter.Value />',
      '  </Meter.Header>',
      '  <Meter.Track />',
      `  <Meter.Description>${description}</Meter.Description>`,
      '</Meter>',
    ].join('\n');
  },
});
