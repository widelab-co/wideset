import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import {
  Avatar,
  Breadcrumbs,
  Calendar,
  Divider,
  Illustration,
  InlineAlert,
  LinkButton,
  Modal,
  NavigationBar,
  Pagination,
  Popup,
  ProgressTracker,
  Sidepanel,
  StatusModal,
  SystemAlert,
  TextInput,
  Tile,
  TimePicker,
  TreeView,
} from '../index';

type Case = { omitted: ReactElement; explicit: ReactElement; expected: string };

const CASES: Record<string, Case> = {
  'Breadcrumbs aria-label': {
    omitted: <Breadcrumbs />,
    explicit: <Breadcrumbs aria-label={undefined} />,
    expected: 'Breadcrumb',
  },
  'NavigationBar.Nav aria-label': {
    omitted: <NavigationBar.Nav />,
    explicit: <NavigationBar.Nav aria-label={undefined} />,
    expected: 'aria-label="Main"',
  },
  'Pagination aria-label': {
    omitted: <Pagination />,
    explicit: <Pagination aria-label={undefined} />,
    expected: 'aria-label="pagination"',
  },
  'Tile.RadioGroup aria-labelledby': {
    omitted: <Tile.RadioGroup label="Plan" />,
    explicit: <Tile.RadioGroup label="Plan" aria-labelledby={undefined} />,
    expected: 'aria-labelledby=',
  },
  'Illustration role': {
    omitted: <Illustration illustration="calendar" title="Nothing found" />,
    explicit: <Illustration illustration="calendar" title="Nothing found" role={undefined} />,
    expected: 'role="img"',
  },
  'InlineAlert role': {
    omitted: <InlineAlert>Saved</InlineAlert>,
    explicit: <InlineAlert role={undefined}>Saved</InlineAlert>,
    expected: 'role="status"',
  },
  'SystemAlert role': {
    omitted: <SystemAlert>Maintenance tonight</SystemAlert>,
    explicit: <SystemAlert role={undefined}>Maintenance tonight</SystemAlert>,
    expected: 'role="status"',
  },
  'Divider role': {
    omitted: <Divider />,
    explicit: <Divider role={undefined} />,
    expected: 'role="separator"',
  },
  'ProgressTracker role': {
    omitted: <ProgressTracker steps={[{}, {}]} />,
    explicit: <ProgressTracker steps={[{}, {}]} role={undefined} />,
    expected: 'role="progressbar"',
  },
  'TreeView.Item role and aria-labelledby': {
    omitted: (
      <TreeView>
        <TreeView.Item value="readme">
          <TreeView.Row>
            <TreeView.Label>Readme</TreeView.Label>
          </TreeView.Row>
        </TreeView.Item>
      </TreeView>
    ),
    explicit: (
      <TreeView>
        <TreeView.Item value="readme" role={undefined} aria-labelledby={undefined}>
          <TreeView.Row>
            <TreeView.Label>Readme</TreeView.Label>
          </TreeView.Row>
        </TreeView.Item>
      </TreeView>
    ),
    expected: 'role="treeitem"',
  },
  'Calendar hideNavigation': {
    omitted: <Calendar mode="single" today={new Date(2026, 0, 15)} />,
    explicit: <Calendar mode="single" today={new Date(2026, 0, 15)} hideNavigation={undefined} />,
    expected: 'data-slot="calendar"',
  },
  'TreeView tabIndex': {
    omitted: <TreeView />,
    explicit: <TreeView tabIndex={undefined} />,
    expected: 'tabindex="0"',
  },
  'Avatar tabIndex': {
    omitted: <Avatar initials="AK" onClick={() => {}} />,
    explicit: <Avatar initials="AK" onClick={() => {}} tabIndex={undefined} />,
    expected: 'tabindex="0"',
  },
  'LinkButton tabIndex': {
    omitted: <LinkButton href="/" disabled />,
    explicit: <LinkButton href="/" disabled tabIndex={undefined} />,
    expected: 'tabindex="-1"',
  },
  'Breadcrumbs.Item type': {
    omitted: <Breadcrumbs.Item>Home</Breadcrumbs.Item>,
    explicit: <Breadcrumbs.Item type={undefined}>Home</Breadcrumbs.Item>,
    expected: 'type="button"',
  },
  'TextInput.Button preset and variant': {
    omitted: (
      <TextInput>
        <TextInput.Button>Copy</TextInput.Button>
      </TextInput>
    ),
    explicit: (
      <TextInput>
        <TextInput.Button preset={undefined} variant={undefined}>
          Copy
        </TextInput.Button>
      </TextInput>
    ),
    expected: 'type="button"',
  },
  'TextInput.Input type': {
    omitted: <TextInput type="password" />,
    explicit: (
      <TextInput type="password">
        <TextInput.Input type={undefined} />
      </TextInput>
    ),
    expected: 'type="password"',
  },
  'TimePicker placeholder': {
    omitted: <TimePicker />,
    explicit: <TimePicker placeholder={undefined} />,
    expected: 'Time',
  },
};

describe('a prop passed as undefined', () => {
  it.each(Object.entries(CASES))(
    'renders %s as if it were left out',
    (_, { omitted, explicit, expected }) => {
      const markup = renderToStaticMarkup(omitted);
      expect(markup).toContain(expected);
      expect(renderToStaticMarkup(explicit)).toBe(markup);
    },
  );

  it('keeps the name of the Modal.Close button', () => {
    render(
      <Modal open>
        <Modal.Content showCloseButton={false}>
          <Modal.Title>Invite</Modal.Title>
          <Modal.Close aria-label={undefined} />
        </Modal.Content>
      </Modal>,
    );
    expect(screen.getByRole('button', { name: 'Close modal' })).toBeInTheDocument();
  });

  it.each(
    Object.entries({
      Modal: (
        <Modal open>
          <Modal.Content role={undefined} aria-labelledby={undefined}>
            <Modal.Title>Filters</Modal.Title>
          </Modal.Content>
        </Modal>
      ),
      StatusModal: (
        <StatusModal open>
          <StatusModal.Content role={undefined} aria-labelledby={undefined}>
            <StatusModal.Title>Filters</StatusModal.Title>
          </StatusModal.Content>
        </StatusModal>
      ),
      Sidepanel: (
        <Sidepanel open>
          <Sidepanel.Panel role={undefined} aria-labelledby={undefined}>
            <Sidepanel.Title>Filters</Sidepanel.Title>
          </Sidepanel.Panel>
        </Sidepanel>
      ),
      Popup: (
        <Popup open>
          <Popup.Container role={undefined} aria-labelledby={undefined}>
            <Popup.Title>Filters</Popup.Title>
          </Popup.Container>
        </Popup>
      ),
    }),
  )('keeps the role of a %s and the name from its title', (_, overlay) => {
    render(overlay);
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
  });

  it('keeps a persistent StatusModal open on Escape', () => {
    render(
      <StatusModal defaultOpen>
        <StatusModal.Content persistent onEscapeKeyDown={undefined}>
          <StatusModal.Title>Payment failed</StatusModal.Title>
        </StatusModal.Content>
      </StatusModal>,
    );
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('still removes the description of an overlay', () => {
    render(
      <>
        <Modal open>
          <Modal.Content aria-describedby={undefined}>
            <Modal.Title>Invite</Modal.Title>
          </Modal.Content>
        </Modal>
        <StatusModal open>
          <StatusModal.Content aria-describedby={undefined}>
            <StatusModal.Title>Payment failed</StatusModal.Title>
          </StatusModal.Content>
        </StatusModal>
        <Sidepanel open>
          <Sidepanel.Panel aria-describedby={undefined}>
            <Sidepanel.Title>Details</Sidepanel.Title>
          </Sidepanel.Panel>
        </Sidepanel>
        <Popup open>
          <Popup.Container aria-describedby={undefined}>
            <Popup.Title>Filters</Popup.Title>
            <Popup.Description>Narrow the list</Popup.Description>
          </Popup.Container>
        </Popup>
      </>,
    );
    const dialogs = screen.getAllByRole('dialog', { hidden: true });
    expect(dialogs).toHaveLength(4);
    for (const dialog of dialogs) {
      expect(dialog).not.toHaveAttribute('aria-describedby');
    }
  });
});
