import type { Meta, StoryObj } from '@storybook/react-vite';

import { exampleStory } from '../../stories/example';
import GoalExample from './examples/meter/goal';
import goalSource from './examples/meter/goal?raw';
import OverLimitExample from './examples/meter/over-limit';
import overLimitSource from './examples/meter/over-limit?raw';
import StatusesExample from './examples/meter/statuses';
import statusesSource from './examples/meter/statuses?raw';
import TypesExample from './examples/meter/types';
import typesSource from './examples/meter/types?raw';
import UsageLimitsExample from './examples/meter/usage-limits';
import usageLimitsSource from './examples/meter/usage-limits?raw';
import { Meter } from './Meter';
import type { MeterStatus, MeterType } from './Meter.types';

const statuses: MeterStatus[] = ['neutral', 'success', 'warning', 'error'];
const statusNotes: Record<MeterStatus, string> = {
  neutral: '',
  success: ', target reached',
  warning: ', close to the limit',
  error: ', over the limit',
};
const types: MeterType[] = ['bar', 'circle'];

const meta = {
  title: 'Components/Meter',
  tags: ['autodocs'],
  component: Meter,
  subcomponents: {
    'Meter.Value': Meter.Value,
  },
  parameters: {
    docs: {
      description: {
        component: `Meter shows a measured amount against a limit or a goal, such as storage used, seats assigned or money raised.
Screen readers announce it as a meter. Use ProgressBar instead for a task the user waits for, such as an upload or an import.
Two display types are available:
- \`bar\` — a horizontal track with an optional label, value and description
- \`circle\` — a compact ring for a table row or a sidebar; it keeps the ring for every status

The application sets \`status\` by its own thresholds; a value above \`max\` fills the track and keeps its real amount.

**Optional Composition:**
\`\`\`
<Meter value={64} max={100}>
  <Meter.Header>
    <Meter.Label>Storage</Meter.Label>
    <Meter.Value />
  </Meter.Header>
  <Meter.Track />
  <Meter.Description>64 of 100 GB used</Meter.Description>
</Meter>
\`\`\``,
      },
    },
  },
  argTypes: {
    value: {
      control: { type: 'number', min: 0, step: 1 },
      table: {
        category: 'Content',
        type: { summary: 'number' },
      },
    },
    max: {
      control: { type: 'number', min: 1, step: 1 },
      table: {
        category: 'Content',
        type: { summary: 'number' },
        defaultValue: { summary: '100' },
      },
    },
    type: {
      control: 'radio',
      options: types,
      table: {
        category: 'Appearance',
        type: { summary: "'bar' | 'circle'" },
        defaultValue: { summary: 'bar' },
      },
    },
    status: {
      control: 'radio',
      options: statuses,
      table: {
        category: 'Appearance',
        type: { summary: "'neutral' | 'success' | 'warning' | 'error'" },
        defaultValue: { summary: 'neutral' },
      },
    },
    children: {
      control: false,
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },
    defaultMotion: {
      control: 'boolean',
      table: { category: 'Behavior', type: { summary: 'boolean' } },
    },
  },
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: ({ type, status = 'neutral', value = 64, max, defaultMotion }) => (
    <div className="max-w-[20rem]">
      {type === 'circle' ? (
        <Meter
          type="circle"
          status={status}
          value={value}
          max={max}
          defaultMotion={defaultMotion}
          aria-label={`Storage${statusNotes[status]}`}
        >
          <Meter.Value />
          <Meter.Track />
        </Meter>
      ) : (
        <Meter type="bar" status={status} value={value} max={max} defaultMotion={defaultMotion}>
          <Meter.Header>
            <Meter.Label>Storage</Meter.Label>
            <Meter.Value />
          </Meter.Header>
          <Meter.Track />
          <Meter.Description>{`${value} of ${max ?? 100} GB used${statusNotes[status]}`}</Meter.Description>
        </Meter>
      )}
    </div>
  ),
  args: {
    type: 'bar',
    status: 'neutral',
    value: 64,
  },
};

export const Types: Story = exampleStory(TypesExample, typesSource);

export const Statuses: Story = exampleStory(StatusesExample, statusesSource);

export const UsageLimits: Story = exampleStory(UsageLimitsExample, usageLimitsSource);

export const Goal: Story = exampleStory(GoalExample, goalSource);

export const OverLimit: Story = exampleStory(OverLimitExample, overLimitSource);

const circleReadings: Record<MeterStatus, number> = {
  neutral: 40,
  success: 100,
  warning: 92,
  error: 120,
};

export const CircleStatuses: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The circle keeps its ring for every status, coloured by it. Without a description, its `aria-label` says what the colour means.',
      },
    },
    controls: { disable: true },
  },
  render: () => (
    <div className="gap-ws-8 flex flex-col">
      {statuses.map((status) => (
        <Meter
          key={status}
          type="circle"
          status={status}
          value={circleReadings[status]}
          aria-label={`Usage${statusNotes[status]}`}
        >
          <Meter.Value />
          <Meter.Track />
        </Meter>
      ))}
    </div>
  ),
};
