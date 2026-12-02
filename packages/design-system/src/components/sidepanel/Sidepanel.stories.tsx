import { RiSearchLine } from '@remixicon/react';
import type { ArgTypes, Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentPropsWithoutRef } from 'react';
import { useArgs } from 'storybook/preview-api';

import { exampleStory } from '../../stories/example';
import { Button } from '../button/Button';
import { IconButton } from '../button/IconButton';
import { Modal } from '../modal/Modal';
import SideExample from './examples/sidepanel/side';
import sideSource from './examples/sidepanel/side?raw';
import SizesExample from './examples/sidepanel/sizes';
import sizesSource from './examples/sidepanel/sizes?raw';
import { Sidepanel } from './Sidepanel';
import type { SidepanelPanelProps } from './Sidepanel.types';
import { SidepanelContent } from './SidepanelContent';
import { SidepanelPanel } from './SidepanelPanel';

const sizes: NonNullable<SidepanelPanelProps['size']>[] = ['sm', 'md', 'lg'];

const sides: NonNullable<SidepanelPanelProps['side']>[] = ['right', 'left'];

type SidepanelStoryArgs = ComponentPropsWithoutRef<typeof Sidepanel> &
  Pick<SidepanelPanelProps, 'size' | 'side'>;

const argTypes = {
  open: {
    description: 'Controlled open state. Pair with onOpenChange to update it.',
    control: 'boolean',
    table: { category: 'Behavior', type: { summary: 'boolean' } },
  },
  onOpenChange: {
    description:
      'Called with the next open state when the trigger or a dismiss action is activated.',
    control: false,
    table: { category: 'Events', type: { summary: '(open: boolean) => void' } },
  },
  size: {
    description: 'The size of the panel, controlling its maximum width. Defaults to md.',
    control: 'radio',
    options: sizes,
    table: {
      category: 'Appearance',
      type: { summary: "'sm' | 'md' | 'lg'" },
      defaultValue: { summary: "'md'" },
    },
  },
  side: {
    description: 'The edge the panel slides in from. Defaults to right.',
    control: 'radio',
    options: sides,
    table: {
      category: 'Appearance',
      type: { summary: "'left' | 'right'" },
      defaultValue: { summary: "'right'" },
    },
  },
} satisfies ArgTypes<SidepanelStoryArgs>;

const meta = {
  title: 'Components/Sidepanel',
  tags: ['autodocs'],
  component: Sidepanel,
  subcomponents: {
    'Sidepanel.Header': Sidepanel.Header,
    'Sidepanel.Footer': Sidepanel.Footer,
    'Sidepanel.Panel': SidepanelPanel,
    'Sidepanel.Content': SidepanelContent,
  },
  parameters: {
    docs: {
      description: {
        component: `Sidepanel is an overlay panel that slides in from the left or right edge of the viewport.
Use it for contextual detail views, settings, or secondary flows that don't require full navigation.

Use Modal for a focused confirmation and Popup for lightweight content anchored to a trigger.

**Composition:**
\`\`\`
<Sidepanel>                      — root, controls open state
  <Sidepanel.Trigger />          — opens the panel
  <Sidepanel.Panel>              — panel surface; controls side and size
    <Sidepanel.Header divider>   — title, description, and optional actions
      <div>
        <Sidepanel.Title />      — accessible dialog title
        <Sidepanel.Description /> — optional supporting text
      </div>
      <Sidepanel.Actions>        — close, search, and other header controls
        <Sidepanel.Close />      — styled close icon
      </Sidepanel.Actions>
    </Sidepanel.Header>
    <Sidepanel.Content />        — scrollable body
    <Sidepanel.Footer divider>   — action area
      <Sidepanel.Close asChild>
        <Button>Cancel</Button>
      </Sidepanel.Close>
    </Sidepanel.Footer>
  </Sidepanel.Panel>
</Sidepanel>
\`\`\``,
      },
    },
  },
  argTypes,
  render: function Render({ size, side, onOpenChange, ...rootArgs }: SidepanelStoryArgs) {
    const [{ open }, updateArgs] = useArgs<SidepanelStoryArgs>();
    return (
      <Sidepanel
        {...rootArgs}
        open={open}
        onOpenChange={(nextOpen) => {
          updateArgs({ open: nextOpen });
          onOpenChange?.(nextOpen);
        }}
      >
        <Sidepanel.Trigger asChild>
          <Button size="md">Open sidepanel</Button>
        </Sidepanel.Trigger>
        <Sidepanel.Panel side={side} size={size}>
          <Sidepanel.Header>
            <Sidepanel.Title>Sidepanel Title</Sidepanel.Title>
            <Sidepanel.Description>Sidepanel Description</Sidepanel.Description>
          </Sidepanel.Header>
          <Sidepanel.Content>Content here</Sidepanel.Content>
          <Sidepanel.Footer>
            <Sidepanel.Close asChild>
              <Button variant="secondary" preset="border">
                Cancel
              </Button>
            </Sidepanel.Close>
          </Sidepanel.Footer>
        </Sidepanel.Panel>
      </Sidepanel>
    );
  },
} satisfies Meta<typeof Sidepanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Interactive playground — click Open sidepanel, then use the controls panel to change size and side.',
      },
    },
  },
  args: {
    size: 'md',
    side: 'right',
    open: false,
  },
};

export const Side: Story = exampleStory(SideExample, sideSource);

export const Sizes: Story = exampleStory(SizesExample, sizesSource);

export const Sides: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The panel anchors to the `right` (default) or the `left` edge. Both are full-height and take their width from `size`.',
      },
    },
  },
  render: ({ size }) => (
    <div className="gap-ws-6 flex flex-wrap">
      {sides.map((side) => (
        <Sidepanel key={side}>
          <Sidepanel.Trigger asChild>
            <Button size="md">Open {side}</Button>
          </Sidepanel.Trigger>
          <Sidepanel.Panel size={size} side={side}>
            <Sidepanel.Header>
              <Sidepanel.Title>{side}</Sidepanel.Title>
              <Sidepanel.Description>Sidepanel Description</Sidepanel.Description>
            </Sidepanel.Header>
            <Sidepanel.Content>Content here</Sidepanel.Content>
            <Sidepanel.Footer>
              <Sidepanel.Close asChild>
                <Button preset="filled">Close</Button>
              </Sidepanel.Close>
            </Sidepanel.Footer>
          </Sidepanel.Panel>
        </Sidepanel>
      ))}
    </div>
  ),
  args: Default.args,
};

export const Composition: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Compose the panel with header, scrollable content, action bar, and footer actions.',
      },
    },
  },
  args: Default.args,
  render: function Render({ size, side, onOpenChange, ...rootArgs }: SidepanelStoryArgs) {
    const [{ open }, updateArgs] = useArgs<SidepanelStoryArgs>();
    return (
      <Sidepanel
        {...rootArgs}
        open={open}
        onOpenChange={(nextOpen) => {
          updateArgs({ open: nextOpen });
          onOpenChange?.(nextOpen);
        }}
      >
        <Sidepanel.Trigger asChild>
          <Button size="md">Open sidepanel</Button>
        </Sidepanel.Trigger>
        <Sidepanel.Panel side={side} size={size}>
          <Sidepanel.Header>
            <div>
              <Sidepanel.Title>Sidepanel Title</Sidepanel.Title>
              <Sidepanel.Description>Sidepanel Description</Sidepanel.Description>
            </div>
            <Sidepanel.Actions>
              <IconButton
                aria-label="Search"
                icon={RiSearchLine}
                preset="border"
                variant="secondary"
                size="sm"
                type="button"
                className="size-ws-forms-sm p-0"
              />
              <Sidepanel.Close />
            </Sidepanel.Actions>
          </Sidepanel.Header>
          <Sidepanel.Content>Content here</Sidepanel.Content>
          <Sidepanel.Footer>
            <Button preset="filled">Save</Button>
            <Sidepanel.Close asChild>
              <Button variant="secondary" preset="border">
                Cancel
              </Button>
            </Sidepanel.Close>
          </Sidepanel.Footer>
        </Sidepanel.Panel>
      </Sidepanel>
    );
  },
};

export const TempBareClose: Story = {
  name: 'Temporary - Default close icon',
  tags: ['!autodocs'],
  render: () => (
    <Sidepanel>
      <Sidepanel.Trigger asChild>
        <Button>Open sidepanel</Button>
      </Sidepanel.Trigger>
      <Sidepanel.Panel size="sm">
        <Sidepanel.Header>
          <div>
            <Sidepanel.Title>Order details</Sidepanel.Title>
            <Sidepanel.Description>Order #4821 is awaiting shipment.</Sidepanel.Description>
          </div>
          <Sidepanel.Actions>
            <Sidepanel.Close />
            <Sidepanel.Close asChild>
              <Button variant="secondary" preset="border" size="sm">
                Cancel
              </Button>
            </Sidepanel.Close>
          </Sidepanel.Actions>
        </Sidepanel.Header>
      </Sidepanel.Panel>
    </Sidepanel>
  ),
};

export const TempHeaderActions: Story = {
  name: 'Temporary - Header actions',
  tags: ['!autodocs'],
  render: () => (
    <Sidepanel>
      <Sidepanel.Trigger asChild>
        <Button>Open sidepanel</Button>
      </Sidepanel.Trigger>
      <Sidepanel.Panel size="sm">
        <Sidepanel.Header>
          <div>
            <Sidepanel.Title>Notification preferences for shared workspace reports</Sidepanel.Title>
            <Sidepanel.Description>Choose who receives the weekly report.</Sidepanel.Description>
          </div>
          <Sidepanel.Actions>
            <Button size="sm" variant="secondary" preset="border">
              Export
            </Button>
            <Button size="sm" variant="secondary" preset="border">
              Manage access
            </Button>
            <Sidepanel.Close />
          </Sidepanel.Actions>
        </Sidepanel.Header>
      </Sidepanel.Panel>
    </Sidepanel>
  ),
};

export const TempSidepanelOverModal: Story = {
  name: 'Temporary - Sidepanel opened from a Modal',
  tags: ['!autodocs'],
  render: () => (
    <Modal>
      <Modal.Trigger asChild>
        <Button>Open modal</Button>
      </Modal.Trigger>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Edit order #4821</Modal.Title>
          <Modal.Description>Review the order history while this modal is open.</Modal.Description>
        </Modal.Header>
        <Modal.Body>
          <Sidepanel>
            <Sidepanel.Trigger asChild>
              <Button>Open sidepanel</Button>
            </Sidepanel.Trigger>
            <Sidepanel.Panel size="sm">
              <Sidepanel.Header>
                <Sidepanel.Title>Order history</Sidepanel.Title>
                <Sidepanel.Description>Recent changes to order #4821.</Sidepanel.Description>
              </Sidepanel.Header>
              <Sidepanel.Content>The order was marked as awaiting shipment.</Sidepanel.Content>
              <Sidepanel.Footer>
                <Sidepanel.Close asChild>
                  <Button variant="secondary" preset="border">
                    Close sidepanel
                  </Button>
                </Sidepanel.Close>
              </Sidepanel.Footer>
            </Sidepanel.Panel>
          </Sidepanel>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  ),
};

export const TempModalOverSidepanel: Story = {
  name: 'Temporary - Modal opened from a Sidepanel',
  tags: ['!autodocs'],
  render: () => (
    <Sidepanel>
      <Sidepanel.Trigger asChild>
        <Button>Open sidepanel</Button>
      </Sidepanel.Trigger>
      <Sidepanel.Panel size="sm">
        <Sidepanel.Header>
          <Sidepanel.Title>Order #4821</Sidepanel.Title>
          <Sidepanel.Description>Awaiting shipment</Sidepanel.Description>
        </Sidepanel.Header>
        <Sidepanel.Content>
          <Modal>
            <Modal.Trigger asChild>
              <Button>Open modal</Button>
            </Modal.Trigger>
            <Modal.Content>
              <Modal.Header>
                <Modal.Title>Confirm shipment</Modal.Title>
                <Modal.Description>Mark order #4821 as shipped?</Modal.Description>
              </Modal.Header>
            </Modal.Content>
          </Modal>
        </Sidepanel.Content>
        <Sidepanel.Footer>
          <Sidepanel.Close asChild>
            <Button variant="secondary" preset="border">
              Close sidepanel
            </Button>
          </Sidepanel.Close>
        </Sidepanel.Footer>
      </Sidepanel.Panel>
    </Sidepanel>
  ),
};
