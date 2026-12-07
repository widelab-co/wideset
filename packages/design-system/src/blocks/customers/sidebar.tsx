// TODO(custom): workspace switcher and account menu are composed by hand (copied from kanban).
import { RiArrowDownSLine } from '@remixicon/react';
import { Sidebar } from '@wideset/react';
import { useState } from 'react';

import { BrandMark } from './brand-mark';
import { account, navigation, savedLists, workspace } from './data';
import { PersonAvatar } from './person-avatar';

/** Content with no place in the collapsed rail: it stays mounted, fades out and leaves the tab order. */
const RAIL_HIDDEN =
  'transition-[opacity,visibility] duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:invisible group-data-[state=collapsed]/sidebar:opacity-0';

/** Text beside something the rail keeps (the mark, the avatar): it fades while the rail clips it. */
const RAIL_FADED =
  'transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0';

/**
 * The workspace sidebar: product, workspace switcher, pages, saved lists and the account. Its surface
 * comes from the screen's `AppShell direction`.
 */
export function CustomersSidebar() {
  const [active, setActive] = useState('customers');

  const links = (
    <nav aria-label="Workspace" className="gap-ws-11 flex flex-col">
      <div className="flex flex-col">
        {navigation.map((item) => (
          <Sidebar.Item
            key={item.id}
            href={`#${item.id}`}
            icon={item.icon}
            label={item.label}
            active={active === item.id}
            onClick={() => setActive(item.id)}
          />
        ))}
      </div>
      <Sidebar.Group>
        <Sidebar.GroupTitle>Lists</Sidebar.GroupTitle>
        {savedLists.map((list) => (
          <Sidebar.Item
            key={list.id}
            href={`#${list.id}`}
            icon={list.icon}
            label={list.label}
            active={active === list.id}
            onClick={() => setActive(list.id)}
          />
        ))}
      </Sidebar.Group>
    </nav>
  );

  return (
    <Sidebar>
      <Sidebar.Header className="pb-ws-0">
        <div className="gap-ws-7 flex flex-col">
          <div className="pb-ws-3 flex items-center">
            {/* The mark and the name give their width to the trigger as the rail narrows. */}
            <div className={`min-w-0 flex-1 overflow-hidden ${RAIL_FADED}`}>
              <div className="gap-ws-7 pl-ws-5 pr-ws-7 flex items-center">
                <BrandMark />
                <span className="typography-label-strong-sm text-ws-dynamic-secondary-default min-w-0 flex-1 truncate">
                  Orbit
                </span>
              </div>
            </div>
            <Sidebar.Trigger />
          </div>
          <button
            type="button"
            className={`border-ws-dynamic-secondary-default bg-ws-static-highlight-base shadow-ws-forms-base rounded-ws-control-lg h-ws-19 px-ws-7 hover:border-ws-dynamic-secondary-hover focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default flex w-full items-center border text-left ${RAIL_HIDDEN}`}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="typography-label-strong-sm text-ws-dynamic-secondary-default truncate">
                {workspace.name}
              </span>
              <span className="typography-label-sm text-ws-static-subtle truncate">
                {workspace.seats} seats
              </span>
            </span>
            <span className="size-ws-11 flex shrink-0 items-center justify-center">
              <RiArrowDownSLine aria-hidden="true" className="size-ws-9 text-ws-static-strong" />
            </span>
          </button>
        </div>
      </Sidebar.Header>

      <Sidebar.Content>{links}</Sidebar.Content>

      <Sidebar.Footer>
        <button
          type="button"
          className="gap-ws-5 px-ws-5 py-ws-3 rounded-ws-control-lg hover:bg-ws-dynamic-tertiary-alpha-strong-default focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default group-data-[state=collapsed]/sidebar:px-ws-2 flex w-full items-center text-left transition-[padding] duration-(--ws-motion-duration-slow)"
        >
          <PersonAvatar name={account.name} initials={account.initials} status="online" />
          <span className={`flex min-w-0 flex-1 flex-col ${RAIL_FADED}`}>
            <span className="typography-label-strong-sm text-ws-static-base truncate">
              {account.name}
            </span>
            <span className="typography-label-sm text-ws-static-subtle truncate">
              {account.email}
            </span>
          </span>
          <span className="size-ws-11 flex shrink-0 items-center justify-center">
            <RiArrowDownSLine
              aria-hidden="true"
              className={`size-ws-9 text-ws-static-strong ${RAIL_FADED}`}
            />
          </span>
        </button>
      </Sidebar.Footer>
    </Sidebar>
  );
}
