import type { Meta, StoryObj } from '@storybook/react-vite';

import { exampleStory } from '../../stories/example';
import { ActionBar } from './ActionBar';
import type { ActionBarProps } from './ActionBar.types';
import AlignmentsExample from './examples/action-bar/alignments';
import alignmentsSource from './examples/action-bar/alignments?raw';
import DefaultExample from './examples/action-bar/default';
import PositionsExample from './examples/action-bar/positions';
import positionsSource from './examples/action-bar/positions?raw';
import SelectionExample from './examples/action-bar/selection';
import selectionSource from './examples/action-bar/selection?raw';

const positions: NonNullable<ActionBarProps['position']>[] = ['bottom', 'top'];

const aligns: NonNullable<ActionBarProps['align']>[] = ['left', 'center', 'right'];

const meta = {
  title: 'Components/ActionBar',
  tags: ['autodocs'],
  component: ActionBar,
  subcomponents: {
    'ActionBar.Label': ActionBar.Label,
    'ActionBar.Actions': ActionBar.Actions,
    'ActionBar.Item': ActionBar.Item,
  },
  parameters: {
    docs: {
      description: {
        component: `ActionBar is a floating container for actions on what the user is working on, with a short label beside them.
Use it for actions on a selection of table rows, list items or files, or on the current state of a page, such as unsaved changes. Actions that do not depend on that context belong in the page or table header as Buttons; confirm a finished bulk action with a Toast.

**Composition:**
\`\`\`
<ActionBar isOpen>               — the floating container; keep it mounted and toggle isOpen
  <ActionBar.Label>              — the text, such as "4 rows selected" or "Unsaved changes"
  <ActionBar.Actions>            — the raised segment, a toolbar: one Tab stop, arrow keys inside
    <ActionBar.Item asChild>     — one control; wrap it in a Tooltip for a small tooltip
      <IconButton preset="ghost" size="sm">  — clear and secondary icon actions
      <Button size="sm">         — the main action, filled
  </ActionBar.Actions>
</ActionBar>
\`\`\``,
      },
    },
  },
  argTypes: {
    isOpen: {
      control: 'boolean',
      table: {
        category: 'Behavior',
        defaultValue: { summary: 'false' },
        type: { summary: 'boolean' },
      },
    },
    position: {
      description: 'Vertical placement of the bar on the screen.',
      control: 'radio',
      options: positions,
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'bottom' },
        type: { summary: "'bottom' | 'top'" },
      },
    },
    align: {
      description: 'Horizontal alignment of the bar on the screen.',
      control: 'radio',
      options: aligns,
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'center' },
        type: { summary: "'left' | 'center' | 'right'" },
      },
    },
    defaultMotion: { table: { category: 'Behavior', type: { summary: 'boolean' } } },
    children: {
      control: false,
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },
    className: {
      description: 'Additional CSS classes for layout overrides.',
      control: 'text',
      table: { category: 'Appearance', type: { summary: 'string' } },
    },
  },
} satisfies Meta<typeof ActionBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      // The bar is fixed to the screen: in its own frame it sits at the frame's edges, where
      // position and align move it, instead of floating over the docs page.
      story: { inline: false, height: '14rem' },
      description: {
        story: 'The bar for four selected rows. Toggle `isOpen` to see it animate in and out.',
      },
    },
  },
  render: (args) => <DefaultExample {...args} />,
  args: {
    isOpen: true,
    position: 'bottom',
    align: 'center',
  },
};

export const Selection: Story = exampleStory(SelectionExample, selectionSource);

export const Positions: Story = exampleStory(PositionsExample, positionsSource);

export const Alignments: Story = exampleStory(AlignmentsExample, alignmentsSource);
