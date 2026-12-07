// TODO(custom): account menu is composed by hand.
import { RiArrowDownSLine } from '@remixicon/react';
import { Avatar, DropdownMenu, ListItem, Sidebar } from '@wideset/react';

import { BrandMark } from './brand-mark';
import { account, navigation } from './data';

/** Text beside something the rail keeps (the mark, the avatar): it fades while the rail clips it. */
const RAIL_FADED =
  'transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0';

/** The account menu: who is signed in, their workspaces and sign-out. */
function AccountMenu({ email }: { email: string }) {
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="gap-ws-5 px-ws-5 py-ws-3 rounded-ws-control-lg hover:bg-ws-dynamic-tertiary-alpha-strong-default focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default group-data-[state=collapsed]/sidebar:px-ws-2 flex w-full items-center text-left transition-[padding] duration-(--ws-motion-duration-slow)"
        >
          <Avatar initials={account.initials} color={account.color} />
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
            <Avatar initials={account.initials} color={account.color} />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>{account.name}</ListItem.Label>
            <ListItem.Description>{email}</ListItem.Description>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item>
          <ListItem.Content>
            <ListItem.Label>Switch workspace</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Item>
          <ListItem.Content>
            <ListItem.Label>Keyboard shortcuts</ListItem.Label>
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

/** The app sidebar (Frame direction: a grey tint beside the white page), Settings open. */
export function AppSidebar({ workspaceName, email }: { workspaceName: string; email: string }) {
  const nav = (
    <nav aria-label="Main" className="flex flex-col">
      {navigation.map(({ id, label, icon, count }) => (
        <Sidebar.Item
          key={id}
          href={`#${id}`}
          icon={icon}
          label={label}
          active={id === 'settings'}
          suffix={count}
        />
      ))}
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
                {workspaceName}
              </span>
            </div>
          </div>
        </div>
        <Sidebar.Trigger />
      </Sidebar.Header>

      <Sidebar.Content>{nav}</Sidebar.Content>

      <Sidebar.Footer>
        <AccountMenu email={email} />
      </Sidebar.Footer>
    </Sidebar>
  );
}
