// TODO(custom): workspace switcher and account menu are composed by hand.
import {
  RiAddLine,
  RiArrowDownSLine,
  RiLogoutBoxRLine,
  RiSearchLine,
  RiSettingsLine,
} from '@remixicon/react';
import {
  Divider,
  DropdownMenu,
  IconButton,
  ListItem,
  Sidebar,
  type SidebarProps,
  TextInput,
} from '@wideset/react';
import { useState, useSyncExternalStore } from 'react';

import { BrandMark } from './brand-mark';
import {
  account,
  helpLink,
  mainLinks,
  type NavLink,
  product,
  settingsLinks,
  workspace,
} from './data';
import { PersonAvatar } from './person-avatar';

/** Content with no place in the collapsed rail: it stays mounted, fades out and leaves the tab order. */
const RAIL_HIDDEN =
  'transition-[opacity,visibility] duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:invisible group-data-[state=collapsed]/sidebar:opacity-0';

/** Text beside something the rail keeps (the mark, the avatar): it fades while the rail clips it. */
const RAIL_FADED =
  'transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0';

const never = () => () => {};
const apple = () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl');

/**
 * ⌘ on Apple keyboards, Ctrl elsewhere; both open the palette everywhere. The server, which has
 * no keyboard, renders Ctrl and the browser corrects it after hydration, so a server-rendered
 * page does not mismatch.
 */
const useModifier = () => useSyncExternalStore(never, apple, () => 'Ctrl');

/**
 * The workspace sidebar: switcher, search, the app's pages, settings and the signed-in account.
 * Its toggle sits in the page bar, so the screen holds `collapsed` and passes it down; collapsed,
 * it keeps the mark, the page icons and the avatar.
 */
export function WorkspaceSidebar({
  onSearch,
  ...props
}: Pick<SidebarProps, 'id' | 'collapsed' | 'onCollapsedChange'> & {
  /** The search field opens the command palette: a click, or Enter. It is the palette's one door
   *  on the screen, so it carries the shortcut; collapsed, it is the search icon. */
  onSearch: () => void;
}) {
  const [active, setActive] = useState('home');
  const modifier = useModifier();

  const link = ({ id, label, icon, activeIcon }: NavLink) => (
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
    <nav aria-label="Workspace" className="gap-ws-9 flex flex-col">
      <div className="flex flex-col">{mainLinks.map(link)}</div>
      <Divider weight="thin" />
      <Sidebar.Group>
        <Sidebar.GroupTitle>Settings</Sidebar.GroupTitle>
        {settingsLinks.map(link)}
      </Sidebar.Group>
    </nav>
  );

  return (
    <Sidebar {...props}>
      <Sidebar.Header className="pb-ws-0">
        <div className="gap-ws-9 flex flex-col">
          <div className="gap-ws-7 pb-ws-7 flex items-center">
            <BrandMark className="size-ws-15" />
            <div className={`flex min-w-0 flex-1 flex-col ${RAIL_FADED}`}>
              <span className="typography-label-strong-sm text-ws-static-strong truncate">
                {workspace.name}
              </span>
              <span className="typography-caption-md text-ws-static-subtle truncate">
                {product.name}
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenu.Trigger asChild>
                <IconButton
                  icon={RiArrowDownSLine}
                  variant="secondary"
                  preset="ghost"
                  size="xs"
                  aria-label="Switch workspace"
                  className={`mr-ws-3 ${RAIL_HIDDEN}`}
                />
              </DropdownMenu.Trigger>
              <DropdownMenu.Content align="end">
                <DropdownMenu.Item data-state="checked">
                  <ListItem.Content>
                    <ListItem.Label>{workspace.name}</ListItem.Label>
                  </ListItem.Content>
                </DropdownMenu.Item>
                <DropdownMenu.Separator />
                <DropdownMenu.Item>
                  <ListItem.Prefix>
                    <RiAddLine className="size-ws-9" />
                  </ListItem.Prefix>
                  <ListItem.Content>
                    <ListItem.Label>New workspace</ListItem.Label>
                  </ListItem.Content>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu>
          </div>
          <TextInput size="sm" className={RAIL_HIDDEN}>
            <TextInput.Prefix inner>
              <TextInput.Icon icon={RiSearchLine} />
            </TextInput.Prefix>
            {/* Read-only: it is the palette's door, not a field of its own. */}
            <TextInput.Input
              type="search"
              placeholder="Search"
              aria-label="Search"
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              readOnly
              onClick={onSearch}
              onKeyDown={(event) => event.key === 'Enter' && onSearch()}
            />
            <TextInput.Suffix inner>
              <span aria-hidden="true" className="typography-caption-md text-ws-static-subtle">
                {`${modifier} K`}
              </span>
            </TextInput.Suffix>
          </TextInput>
        </div>
      </Sidebar.Header>

      <Sidebar.Content>{nav}</Sidebar.Content>

      <Sidebar.Footer>
        <div className="gap-ws-9 flex flex-col">
          <div className="flex flex-col">{link(helpLink)}</div>
          {/* On the grey ground the line keeps the nav's inset: run edge to edge, it would stop
              short of the page and read as broken. */}
          <div className="border-ws-static-base pt-ws-5 border-t">
            <DropdownMenu>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="gap-ws-5 px-ws-5 py-ws-3 rounded-ws-control-lg hover:bg-ws-dynamic-tertiary-alpha-strong-default focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default group-data-[state=collapsed]/sidebar:px-ws-2 flex w-full items-center text-left transition-[padding] duration-(--ws-motion-duration-slow)"
                >
                  <PersonAvatar name={account.name} initials={account.initials} color="orange" />
                  <span className={`flex min-w-0 flex-1 flex-col ${RAIL_FADED}`}>
                    <span className="typography-label-strong-sm text-ws-static-base truncate">
                      {account.name}
                    </span>
                    <span className="typography-caption-md text-ws-static-subtle truncate">
                      {account.email}
                    </span>
                  </span>
                  <RiArrowDownSLine
                    aria-hidden="true"
                    className={`size-ws-9 text-ws-static-strong ${RAIL_FADED}`}
                  />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content side="top" align="start" className="w-[14rem]">
                <DropdownMenu.Item>
                  <ListItem.Prefix>
                    <RiSettingsLine className="size-ws-9" />
                  </ListItem.Prefix>
                  <ListItem.Content>
                    <ListItem.Label>Account settings</ListItem.Label>
                  </ListItem.Content>
                </DropdownMenu.Item>
                <DropdownMenu.Separator />
                <DropdownMenu.Item variant="danger">
                  <ListItem.Prefix>
                    <RiLogoutBoxRLine className="size-ws-9" />
                  </ListItem.Prefix>
                  <ListItem.Content>
                    <ListItem.Label>Log out</ListItem.Label>
                  </ListItem.Content>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu>
          </div>
        </div>
      </Sidebar.Footer>
    </Sidebar>
  );
}
