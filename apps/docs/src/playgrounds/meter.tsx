import { Meter } from '@wideset/react';

import { playground, type Values } from '../lib/playground-kit';

type Reading = { label: string; value: number; description: string; circleName: string };

const READINGS: Record<string, Reading> = {
  neutral: {
    label: 'Storage',
    value: 64,
    description: '64 of 100 GB used',
    circleName: 'Storage',
  },
  warning: {
    label: 'API calls',
    value: 92,
    description: '92,000 of 100,000 calls this month',
    circleName: 'API calls, close to the monthly limit',
  },
  error: {
    label: 'Storage',
    value: 120,
    description: '20 GB over your plan. Uploads are paused.',
    circleName: 'Storage, over the plan limit',
  },
  success: {
    label: 'Raised',
    value: 100,
    description: 'Goal of $10,000 reached',
    circleName: 'Raised, goal reached',
  },
};

const reading = (v: Values) => READINGS[String(v.status)] ?? READINGS.neutral;

/** The header and description only exist on the bar; the circle composes its percentage. */
const composed = (v: Values) => v.type === 'bar' && Boolean(v.label);
const circleValue = (v: Values) => v.type === 'circle' && Boolean(v.label);

/** Type and status come from `MeterProps`; this file adds a reading per status and the parts. */
export default playground({
  from: 'MeterProps',
  content: [{ key: 'label', label: 'Text', type: 'switch', default: true }],
  render: (v, { props }) => {
    const { label, value, description, circleName } = reading(v);
    return (
      <div className={v.type === 'bar' ? 'w-[20rem] max-w-full' : undefined}>
        {composed(v) ? (
          <Meter {...props()} value={value}>
            <Meter.Header>
              <Meter.Label>{label}</Meter.Label>
              <Meter.Value />
            </Meter.Header>
            <Meter.Track />
            <Meter.Description>{description}</Meter.Description>
          </Meter>
        ) : circleValue(v) ? (
          <Meter {...props()} value={value} aria-label={circleName}>
            <Meter.Value />
            <Meter.Track />
          </Meter>
        ) : (
          <Meter {...props()} value={value} aria-label={v.type === 'bar' ? label : circleName} />
        )}
      </div>
    );
  },
  code: (v, { attrs }) => {
    const { label, value, description, circleName } = reading(v);
    const props = [...attrs().trim().split(' '), `value={${value}}`].filter(Boolean);
    const name = v.type === 'bar' ? label : circleName;
    const open = `<Meter ${[...props, `aria-label="${name}"`].join(' ')}`;
    if (circleValue(v)) {
      return [`${open}>`, '  <Meter.Value />', '  <Meter.Track />', '</Meter>'].join('\n');
    }
    if (!composed(v)) return `${open} />`;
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
