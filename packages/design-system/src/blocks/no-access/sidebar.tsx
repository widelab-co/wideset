// TODO(custom): account menu is composed by hand.
import { RiArrowDownSLine } from '@remixicon/react';
import { DropdownMenu, ListItem, Sidebar } from '@wideset/react';
import { useState } from 'react';

import { BrandMark } from './brand-mark';
import { account, navigation, type NavLink, workspace, workspaceNavigation } from './data';
import { PersonAvatar } from './person-avatar';

/** Text beside something the rail keeps (the mark, the avatar): it fades while the rail clips it. */
const RAIL_FADED =
  'transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0';

/** The account menu: who is signed in, their settings and sign-out. */
function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="gap-ws-5 px-ws-5 py-ws-3 rounded-ws-control-lg hover:bg-ws-dynamic-tertiary-alpha-strong-default focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default group-data-[state=collapsed]/sidebar:px-ws-2 flex w-full items-center text-left transition-[padding] duration-(--ws-motion-duration-slow)"
        >
          <PersonAvatar
            name={account.name}
            initials={account.initials}
            color={account.color}
            status="online"
          />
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
            <PersonAvatar
              name={account.name}
              initials={account.initials}
              color={account.color}
              status="online"
            />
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

/** The app sidebar (Frame direction: a grey tint beside the white page). */
export function AppSidebar() {
  const [active, setActive] = useState('reports');

  const item = ({ id, label, icon, activeIcon }: NavLink) => (
    <Sidebar.Item
      key={id}
      href={`#${id}`}
      icon={active === id ? (activeIcon ?? icon) : icon}
      label={label}
      active={active === id}
      onClick={() => setActive(id)}
    />
  );

  const nav = (
    <nav aria-label="Main" className="gap-ws-7 flex flex-col">
      <div className="flex flex-col">{navigation.map(item)}</div>
      <Sidebar.Group>
        <Sidebar.GroupTitle>Workspace</Sidebar.GroupTitle>
        {workspaceNavigation.map(item)}
      </Sidebar.Group>
    </nav>
  );

  return (
    <Sidebar>
      <Sidebar.Header>
        <div className="flex items-center">
          {/* The mark and the name give their width to the trigger as the rail narrows. */}
          <div className={`min-w-0 flex-1 overflow-hidden ${RAIL_FADED}`}>
            <div className="gap-ws-7 pl-ws-5 pr-ws-7 flex items-center">
              <BrandMark />
              <span className="typography-label-strong-sm text-ws-dynamic-secondary-default min-w-0 flex-1 truncate">
                {workspace.name}
              </span>
            </div>
          </div>
        </div>
        <Sidebar.Trigger />
      </Sidebar.Header>

      <Sidebar.Content>{nav}</Sidebar.Content>

      <Sidebar.Footer>
        <AccountMenu />
      </Sidebar.Footer>
    </Sidebar>
  );
}
