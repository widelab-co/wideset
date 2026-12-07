import type { RemixiconComponentType } from '@remixicon/react';
import {
  RiArrowDownSLine,
  RiArrowLeftRightLine,
  RiBarChartLine,
  RiBox3Line,
  RiDashboardFill,
  RiFileCopyLine,
  RiSecurePaymentLine,
  RiUser3Line,
  RiWalletLine,
} from '@remixicon/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { exampleStory } from '../../stories/example';
import { Avatar } from '../avatar/Avatar';
import { IconButton } from '../button/IconButton';
import { ProgressBar } from '../progress-bar/ProgressBar';
import CollapsedExample from './examples/sidebar/collapsed';
import collapsedSource from './examples/sidebar/collapsed?raw';
import GroupsExample from './examples/sidebar/groups';
import groupsSource from './examples/sidebar/groups?raw';
import ProviderExample from './examples/sidebar/provider';
import providerSource from './examples/sidebar/provider?raw';
import StatesExample from './examples/sidebar/states';
import statesSource from './examples/sidebar/states?raw';
import SuffixesExample from './examples/sidebar/suffixes';
import suffixesSource from './examples/sidebar/suffixes?raw';
import { Sidebar } from './Sidebar';
import { SidebarContent } from './SidebarContent';
import { SidebarGroup } from './SidebarGroup';
import { SidebarGroupAction } from './SidebarGroupAction';
import { SidebarGroupTitle } from './SidebarGroupTitle';
import { SidebarItem } from './SidebarItem';
import { SidebarTrigger } from './SidebarTrigger';

type NavEntry = {
  icon?: RemixiconComponentType;
  label?: string;
  active?: boolean;
};

const mainNav: NavEntry[] = [
  { icon: RiDashboardFill, label: 'Dashboard', active: true },
  { icon: RiWalletLine, label: 'Balances' },
  { icon: RiUser3Line, label: 'Customers' },
];

const fullNav: NavEntry[] = [
  { icon: RiDashboardFill, label: 'Dashboard', active: true },
  { icon: RiWalletLine, label: 'Balances' },
  { icon: RiArrowLeftRightLine, label: 'Transactions' },
  { icon: RiUser3Line, label: 'Customers' },
  { icon: RiBox3Line, label: 'Products' },
];

const productsNav: NavEntry[] = [
  { icon: RiSecurePaymentLine, label: 'Payments' },
  { icon: RiFileCopyLine, label: 'Billing' },
  { icon: RiBarChartLine, label: 'Reporting' },
];

/** Content with no place in the rail: it stays mounted, fades out and leaves the tab order. */
const railHidden =
  'transition-[opacity,visibility] duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:invisible group-data-[state=collapsed]/sidebar:opacity-0';

/** Text beside something the rail keeps: it fades while the rail clips it. */
const railFaded =
  'transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0';

const meta = {
  title: 'Components/Sidebar',
  tags: ['autodocs'],
  component: Sidebar,
  subcomponents: {
    'Sidebar.Content': SidebarContent,
    'Sidebar.Group': SidebarGroup,
    'Sidebar.GroupTitle': SidebarGroupTitle,
    'Sidebar.GroupAction': SidebarGroupAction,
    'Sidebar.Item': SidebarItem,
    'Sidebar.Trigger': SidebarTrigger,
  },
  parameters: {
    docs: {
      description: {
        component: `Sidebar is a collapsible vertical navigation panel. Use it as the primary app navigation shell when the layout needs to support both an expanded label view and a compact icon-only view.

Use Tabs to switch sections within a page and Breadcrumbs to show hierarchy.

**Composition:**
\`\`\`
<SidebarProvider>                  — optional; holds the state so a trigger or useSidebar() works on the page too
<Sidebar>                          — root container; holds the collapsed state when there is no provider
  <Sidebar.Header>                 — sidebar title/branding row; never scrolls
    <Sidebar.Trigger />            — default icon button that toggles collapse
  </Sidebar.Header>
  <Sidebar.Content>                — everything between header and footer; the one scroll area
    <Sidebar.Group>                — a run of items
      <Sidebar.GroupTitle>         — names the group; cut short ("P…") when collapsed
      <Sidebar.GroupAction>        — the group's one action, on the title's row
      <Sidebar.Item href="/" icon={Icon} label="Label" active />
    </Sidebar.Group>
  </Sidebar.Content>
  <Sidebar.Footer>                 — pinned to the bottom; never scrolls
  <Sidebar.Trigger asChild>        — merge toggle behaviour onto a custom element
    <button>Custom</button>
  </Sidebar.Trigger>
</Sidebar>
\`\`\``,
      },
    },
  },
  argTypes: {
    defaultMotion: { table: { category: 'Behavior', type: { summary: 'boolean' } } },
    defaultCollapsed: {
      control: 'boolean',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    collapsed: {
      control: 'boolean',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
      },
    },
    surface: {
      control: 'radio',
      options: ['page', 'tinted', 'frame'],
      table: {
        category: 'Appearance',
        type: { summary: "'page' | 'tinted' | 'frame'" },
        defaultValue: { summary: "the AppShell direction's surface, 'page' outside one" },
      },
    },
    onCollapsedChange: {
      control: false,
      table: {
        category: 'Events',
        type: { summary: '(collapsed: boolean) => void' },
      },
    },
    children: {
      description:
        'Sidebar content, composed from its header, content, groups, items, footer and trigger.',
      control: false,
      table: { category: 'Content', type: { summary: 'React.ReactNode' } },
    },
    className: {
      description: 'Additional CSS classes merged with the sidebar root element.',
      control: false,
      table: { category: 'Appearance', type: { summary: 'string' } },
    },
  },
} satisfies Meta<typeof Sidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

const Logo = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden focusable="false">
    <path
      className="fill-(--ws-non-semantic-fill-brand-strong)"
      d="M0 16C0 8.45753 0 4.68629 2.34315 2.34315C4.68629 0 8.45753 0 16 0C23.5425 0 27.3137 0 29.6569 2.34315C32 4.68629 32 8.45753 32 16C32 23.5425 32 27.3137 29.6569 29.6569C27.3137 32 23.5425 32 16 32C8.45753 32 4.68629 32 2.34315 29.6569C0 27.3137 0 23.5425 0 16Z"
    />
    <path
      className="fill-ws-non-semantic-brand-on-strong"
      d="M21.6907 12C21.6907 12 19.618 17.322 19.5381 17.5183C19.4954 17.4215 17.1775 12 17.1775 12H15.0877C15.0877 12 12.7755 17.5183 12.7413 17.5916C12.7042 17.5157 10.2409 12 10.2409 12H8L11.7434 20H13.8047L16.1483 14.3403H16.1853C16.211 14.3953 18.5802 20 18.5802 20H20.7042C20.7042 20 23.9772 12.0707 24 12.0052L21.6935 12H21.6907Z"
    />
  </svg>
);

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Minimal working sidebar — click the trigger to toggle. Use `defaultCollapsed` in the controls panel to set the initial state.',
      },
    },
  },
  render: (args) => (
    <div className="bg-ws-static-background border-ws-dynamic-secondary-default flex h-screen w-full border">
      <Sidebar {...args}>
        <Sidebar.Header>
          <div className="flex items-center">
            <div className={`min-w-0 flex-1 overflow-hidden ${railFaded}`}>
              <div className="gap-ws-7 pl-ws-5 flex items-center">
                <Logo />
                <span className="typography-label-strong-sm text-ws-dynamic-secondary-default">
                  Wideset
                </span>
              </div>
            </div>
          </div>
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Content>
          <nav className="gap-ws-2 flex flex-col">
            {mainNav.map(({ icon, label, active }) => (
              <Sidebar.Item key={label} href="#" icon={icon} label={label} active={active} />
            ))}
          </nav>
        </Sidebar.Content>
      </Sidebar>
    </div>
  ),
  args: {
    defaultCollapsed: false,
  },
};

export const Collapsed: Story = exampleStory(CollapsedExample, collapsedSource);

export const Groups: Story = exampleStory(GroupsExample, groupsSource);

export const States: Story = exampleStory(StatesExample, statesSource);

export const Suffixes: Story = exampleStory(SuffixesExample, suffixesSource);

export const Provider: Story = exampleStory(ProviderExample, providerSource);

export const Composition: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Full application sidebar with a branded header, account switcher, primary navigation, secondary navigation, onboarding progress, and user profile section. Everything is one tree for both modes: nothing unmounts when the sidebar collapses. What the rail has no room for (the workspace card, the onboarding card) fades out off the state of the root with `group-data-[state=collapsed]/sidebar:invisible`.',
      },
    },
  },
  render: (args) => (
    <div className="bg-ws-static-background border-ws-dynamic-secondary-default flex h-screen w-full border">
      <Sidebar {...args}>
        <Sidebar.Header>
          <div className="flex items-center">
            <div className={`min-w-0 flex-1 overflow-hidden ${railFaded}`}>
              <div className="gap-ws-7 pl-ws-5 flex items-center">
                <Logo />
                <span className="typography-label-strong-sm text-ws-dynamic-secondary-default">
                  Wideset
                </span>
              </div>
            </div>
          </div>
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Content>
          <Sidebar.Group>
            <div
              className={`rounded-ws-control-lg border-ws-dynamic-secondary-default bg-ws-static-highlight-base shadow-ws-forms-base px-ws-7 py-ws-5 flex items-center border ${railHidden}`}
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="typography-label-strong-sm text-ws-dynamic-secondary-default truncate">
                  Widelab
                </span>
                <span className="typography-label-sm text-ws-static-subtle truncate">31 seats</span>
              </div>
              <IconButton
                icon={RiArrowDownSLine}
                variant="secondary"
                preset="ghost"
                size="sm"
                iconClassName="text-ws-static-strong size-ws-9"
                aria-label="Switch workspace"
              />
            </div>
          </Sidebar.Group>
          <nav className="gap-ws-2 flex flex-col">
            {fullNav.map(({ icon, label, active }) => (
              <Sidebar.Item key={label} href="#" icon={icon} label={label} active={active} />
            ))}
            <Sidebar.Group>
              <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
              {productsNav.map(({ icon, label }) => (
                <Sidebar.Item key={label} href="#" icon={icon} label={label} />
              ))}
            </Sidebar.Group>
          </nav>
          <Sidebar.Group>
            <div
              className={`rounded-ws-container-md border-ws-static-base bg-ws-static-container p-ws-9 gap-ws-5 flex flex-col border ${railHidden}`}
            >
              <div className="text-ws-dynamic-secondary-default typography-label-strong-sm flex items-center justify-between">
                <span>Onboarding</span>
                <span>3/5</span>
              </div>
              <ProgressBar value={60} />
              <span className="typography-label-sm text-ws-static-subtle truncate">
                Fulfill personal information
              </span>
            </div>
          </Sidebar.Group>
        </Sidebar.Content>
        <Sidebar.Footer>
          {/* The avatar comes first, so the rail keeps it; the padding closes in to centre it. */}
          <div className="rounded-ws-control-lg gap-ws-5 px-ws-5 py-ws-3 group-data-[state=collapsed]/sidebar:px-ws-2 flex items-center transition-[padding] duration-(--ws-motion-duration-slow)">
            <Avatar initials="AS" status="online" />
            <div className={`flex min-w-0 flex-1 flex-col ${railFaded}`}>
              <span className="typography-label-strong-sm text-ws-static-base truncate">
                Adam Smith
              </span>
              <span className="typography-label-sm text-ws-static-subtle truncate">
                hello@wideset.co
              </span>
            </div>
            <IconButton
              icon={RiArrowDownSLine}
              variant="secondary"
              preset="ghost"
              size="sm"
              className={`outline-current ${railHidden}`}
              iconClassName="text-ws-static-strong size-ws-9"
              aria-label="Open profile menu"
            />
          </div>
        </Sidebar.Footer>
      </Sidebar>
    </div>
  ),
  args: {
    ...Default.args,
  },
};
