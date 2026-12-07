import { type RemixiconComponentType, RiAddLine, RiArrowDownSLine } from '@remixicon/react';
import {
  Avatar,
  Button,
  cn,
  Divider,
  DropdownMenu,
  ListItem,
  ProgressBar,
  Sidebar,
  Tag,
} from '@wideset/react';
import { useState } from 'react';

import { BrandMark } from './brand-mark';
import {
  account,
  categories,
  type CategoryColor,
  navigation,
  spaces,
  usage,
  workspace,
} from './data';

/** Content with no place in the collapsed rail: it stays mounted, fades out and leaves the tab order. */
const RAIL_HIDDEN =
  'transition-[opacity,visibility] duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:invisible group-data-[state=collapsed]/sidebar:opacity-0';

/** Text beside something the rail keeps (the mark, the avatar): it fades while the rail clips it. */
const RAIL_FADED =
  'transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0';

const CATEGORY: Record<CategoryColor, { swatch: string; text: string }> = {
  indigo: {
    swatch: 'bg-ws-non-semantic-indigo-strong',
    text: 'text-ws-non-semantic-indigo-on-subtle',
  },
  blue: { swatch: 'bg-ws-non-semantic-blue-strong', text: 'text-ws-non-semantic-blue-on-subtle' },
  cyan: { swatch: 'bg-ws-non-semantic-cyan-strong', text: 'text-ws-non-semantic-cyan-on-subtle' },
};

/** A category's colour square, passed as the item icon. */
const swatch = (color: CategoryColor): RemixiconComponentType => {
  const Swatch = ({ className }: { className?: string }) => (
    <span
      aria-hidden="true"
      className={cn(className, 'rounded-ws-control-md', CATEGORY[color].swatch)}
    />
  );
  return Swatch;
};

const SWATCH_ICON: Record<CategoryColor, RemixiconComponentType> = {
  indigo: swatch('indigo'),
  blue: swatch('blue'),
  cyan: swatch('cyan'),
};

/** The account menu: who is signed in, settings, plan usage and sign-out. */
function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="gap-ws-5 px-ws-5 py-ws-3 rounded-ws-control-lg hover:bg-ws-dynamic-tertiary-alpha-strong-default focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default group-data-[state=collapsed]/sidebar:px-ws-2 flex w-full items-center text-left transition-[padding] duration-(--ws-motion-duration-slow)"
        >
          <Avatar initials={account.initials} color={account.color} status="online" />
          <span className={`flex min-w-0 flex-1 flex-col ${RAIL_FADED}`}>
            <span className="typography-label-strong-sm text-ws-static-base truncate">
              {account.name}
            </span>
            <span className="typography-label-sm text-ws-static-subtle truncate">
              {account.role}
            </span>
          </span>
          <RiArrowDownSLine
            aria-hidden="true"
            className={`size-ws-9 text-ws-static-strong ${RAIL_FADED}`}
          />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content side="top" align="start" className="w-[13.875rem]">
        <DropdownMenu.Item>
          <ListItem.Prefix>
            <Avatar initials={account.initials} color={account.color} status="online" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>{account.name}</ListItem.Label>
            <ListItem.Description>{account.email}</ListItem.Description>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item>
          <ListItem.Content>
            <ListItem.Label>Account</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Item>
          <ListItem.Content>
            <ListItem.Label>Preferences</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Item>
          <ListItem.Content>
            <ListItem.Label>Subscription</ListItem.Label>
          </ListItem.Content>
          <ListItem.Suffix>
            <Tag color="purple">Pro</Tag>
          </ListItem.Suffix>
        </DropdownMenu.Item>
        <DropdownMenu.Item>
          <ListItem.Content>
            <ListItem.Label>Team</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <div className="p-ws-7 gap-ws-5 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="typography-label-strong-sm text-ws-dynamic-secondary-default">
              {usage.label}
            </span>
            <span className="typography-body-sm text-ws-static-subtle tabular-nums">
              {usage.used.toLocaleString('en')} / {usage.limit / 1000}K
            </span>
          </div>
          <ProgressBar value={usage.used} max={usage.limit} aria-label={`${usage.label} used`} />
          <span className="typography-body-sm text-ws-static-subtle self-end">{usage.resets}</span>
        </div>
        <DropdownMenu.Separator />
        <DropdownMenu.Item variant="danger">
          <ListItem.Content>
            <ListItem.Label>Log out</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}

/** The app sidebar (Frame direction: it sits on the grey frame). */
export function CommunicationSidebar() {
  const [active, setActive] = useState('chats');

  const nav = (
    <nav aria-label="Main" className="gap-ws-7 flex flex-col">
      <div className="flex flex-col">
        {navigation.map(({ id, label, icon, count }) => (
          <Sidebar.Item
            key={id}
            href={`#${id}`}
            icon={icon}
            label={label}
            active={active === id}
            suffix={
              count ? (
                <Tag size="sm" shape="rounded" color="blue">
                  {count}
                </Tag>
              ) : undefined
            }
            onClick={() => setActive(id)}
          />
        ))}
      </div>
      <Sidebar.Group>
        <Sidebar.GroupTitle>Spaces</Sidebar.GroupTitle>
        {spaces.map(({ id, label, icon }) => (
          <Sidebar.Item
            key={id}
            href={`#${id}`}
            icon={icon}
            label={label}
            active={active === id}
            onClick={() => setActive(id)}
          />
        ))}
      </Sidebar.Group>
      {/* The line runs edge to edge, out of the sidebar's own inset. */}
      <Divider weight="thin" className={`-mr-ws-6 -ml-ws-5 w-auto ${RAIL_HIDDEN}`} />
      <Sidebar.Group>
        <Sidebar.GroupTitle>Categories</Sidebar.GroupTitle>
        {categories.map(({ id, label, color, count }) => (
          <Sidebar.Item
            key={id}
            href={`#${id}`}
            icon={SWATCH_ICON[color]}
            label={<span className={CATEGORY[color].text}>{label}</span>}
            active={active === id}
            suffix={count}
            onClick={() => setActive(id)}
          />
        ))}
      </Sidebar.Group>
    </nav>
  );

  return (
    <Sidebar>
      <Sidebar.Header className="pb-ws-0">
        <div className="gap-ws-9 flex flex-col">
          <div className="pb-ws-3 flex items-center">
            {/* The mark and the name give their width to the trigger as the rail narrows. */}
            <div className={`min-w-0 flex-1 overflow-hidden ${RAIL_FADED}`}>
              <div className="gap-ws-7 pl-ws-5 pr-ws-7 flex items-center">
                <BrandMark />
                <span className="typography-label-strong-sm text-ws-dynamic-secondary-default min-w-0 flex-1 truncate">
                  {workspace.name}
                </span>
              </div>
            </div>
            <Sidebar.Trigger />
          </div>
          <Button variant="secondary" preset="border" size="sm" className={`w-full ${RAIL_HIDDEN}`}>
            <Button.Icon icon={RiAddLine} />
            Add new
          </Button>
        </div>
      </Sidebar.Header>

      <Sidebar.Content>{nav}</Sidebar.Content>

      <Sidebar.Footer>
        <AccountMenu />
      </Sidebar.Footer>
    </Sidebar>
  );
}
