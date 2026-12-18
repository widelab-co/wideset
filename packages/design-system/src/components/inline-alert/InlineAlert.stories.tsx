import type { Meta, StoryObj } from '@storybook/react-vite';

import { exampleStory } from '../../stories/example';
import OrientationExample from './examples/inline-alert/orientation';
import orientationSource from './examples/inline-alert/orientation?raw';
import PersistentExample from './examples/inline-alert/persistent';
import persistentSource from './examples/inline-alert/persistent?raw';
import StatusesExample from './examples/inline-alert/statuses';
import statusesSource from './examples/inline-alert/statuses?raw';
import { InlineAlert } from './InlineAlert';
import type { InlineAlertProps } from './InlineAlert.types';

const statuses: NonNullable<InlineAlertProps['status']>[] = ['error', 'warning', 'success', 'info'];

const orientations: NonNullable<InlineAlertProps['orientation']>[] = ['horizontal', 'vertical'];

const statusTitles: Record<NonNullable<InlineAlertProps['status']>, string> = {
  error: 'Publishing failed',
  warning: 'Review before publishing',
  success: 'Changes saved',
  info: 'Heads up',
};

const statusMessages: Record<NonNullable<InlineAlertProps['status']>, string> = {
  error: 'We could not publish your changes. Check the required fields and try again.',
  warning: 'This update affects 12 records. Confirm the details before you continue.',
  success: 'Your workspace was updated successfully and is ready to share.',
  info: 'A teammate left new comments on this file. Review them before the next handoff.',
};

const statusActions: Record<NonNullable<InlineAlertProps['status']>, string> = {
  error: 'Retry',
  warning: 'Review',
  success: 'Open',
  info: 'View',
};

const meta = {
  title: 'Components/InlineAlert',
  tags: ['autodocs'],
  component: InlineAlert,
  subcomponents: {
    'InlineAlert.Action': InlineAlert.Action,
  },
  parameters: {
    docs: {
      description: {
        component: `InlineAlert presents persistent, in-context feedback inside the current layout.
Use it when the message should stay attached to the section or workflow it affects.
Do not use it for transient global notifications that should float above the interface; use Toast for that.

**Composition:**
\`\`\`
<InlineAlert>                — root, controls status, orientation, and dismiss behavior
  <InlineAlert.Title>        — optional short heading
  <InlineAlert.Message>      — main inline message
  <InlineAlert.Action>       — optional inline action; forwards Button props and defaults to border / secondary / sm
</InlineAlert>
\`\`\``,
      },
    },
  },
  argTypes: {
    dismissAriaLabel: { table: { category: 'Content', type: { summary: 'string' } } },
    status: {
      description: 'The semantic status of the alert.',
      control: 'radio',
      options: statuses,
      table: {
        category: 'Appearance',
        type: { summary: 'error | warning | success | info' },
        defaultValue: { summary: 'info' },
      },
    },
    orientation: {
      description: 'Layout orientation.',
      control: 'radio',
      options: orientations,
      table: {
        category: 'Appearance',
        type: { summary: 'horizontal | vertical' },
        defaultValue: { summary: 'horizontal' },
      },
    },
    dismissed: {
      control: 'boolean',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
      },
    },
    persistent: {
      control: 'boolean',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    onDismiss: {
      table: {
        category: 'Events',
        type: { summary: '() => void' },
      },
    },
    children: {
      control: false,
      table: {
        category: 'Content',
        type: { summary: 'ReactNode' },
      },
    },
    className: {
      control: 'text',
      table: {
        category: 'Appearance',
        type: { summary: 'string' },
      },
    },
  },
} satisfies Meta<typeof InlineAlert>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Minimal working example with the default inline layout and active controls for the main public props.',
      },
    },
  },
  render: function Render(storyArgs) {
    const { status, ...args } = storyArgs;
    const currentStatus = status ?? 'info';

    return (
      <InlineAlert {...args} status={currentStatus}>
        <InlineAlert.Title>{statusTitles[currentStatus]}</InlineAlert.Title>
        <InlineAlert.Message>{statusMessages[currentStatus]}</InlineAlert.Message>
        <InlineAlert.Action>{statusActions[currentStatus]}</InlineAlert.Action>
      </InlineAlert>
    );
  },
  args: {
    status: 'info',
    orientation: 'horizontal',
    persistent: false,
    className: '',
  },
};

export const Statuses: Story = exampleStory(StatusesExample, statusesSource);

export const Orientation: Story = exampleStory(OrientationExample, orientationSource);

export const Persistent: Story = exampleStory(PersistentExample, persistentSource);

export const States: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Use the default dismissible state when the user should be able to clear the message locally. Switch to `persistent` when the alert must remain visible until another system or user action removes it. The `dismissed` prop can also be controlled externally to hide the alert completely.',
      },
    },
  },
  argTypes: {
    persistent: { table: { disable: true } },
    dismissed: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  render: (args) => (
    <div className="gap-ws-11 flex flex-col">
      <InlineAlert {...args} persistent={false}>
        <InlineAlert.Title>Dismissible alert</InlineAlert.Title>
        <InlineAlert.Message>
          Use this state when the user should be able to clear the message after reading it.
        </InlineAlert.Message>
        <InlineAlert.Action>Retry</InlineAlert.Action>
      </InlineAlert>
      <InlineAlert {...args} persistent>
        <InlineAlert.Title>Persistent alert</InlineAlert.Title>
        <InlineAlert.Message>
          Use this state when the alert must stay visible until another action resolves it.
        </InlineAlert.Message>
        <InlineAlert.Action>Contact support</InlineAlert.Action>
      </InlineAlert>
    </div>
  ),
  args: {
    ...Default.args,
    status: 'warning',
  },
};

export const Composition: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A more complete composition for multi-step guidance: combine title and message slots with more than one action when the alert needs to keep the user inside the current workflow.',
      },
    },
  },
  argTypes: {
    status: { table: { disable: true } },
    orientation: { table: { disable: true } },
    persistent: { table: { disable: true } },
    dismissed: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  render: (args) => (
    <InlineAlert {...args} status="warning" orientation="vertical">
      <InlineAlert.Title>Pending changes require review</InlineAlert.Title>
      <InlineAlert.Message>
        23 records were updated automatically. Review the affected fields before you publish the
        next release.
      </InlineAlert.Message>
      <InlineAlert.Action>Review changes</InlineAlert.Action>
      <InlineAlert.Action variant="secondary">Dismiss</InlineAlert.Action>
    </InlineAlert>
  ),
  args: {
    ...Default.args,
  },
};
