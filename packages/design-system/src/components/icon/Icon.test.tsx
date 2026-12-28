import { RiArrowRightSLine, RiCheckLine } from '@remixicon/react';
import { act, render } from '@testing-library/react';
import { createRef, lazy, type ReactElement, type ReactNode, Suspense } from 'react';
import { describe, expect, it } from 'vitest';

import type { IconSource } from '../../types/icon.types';
import { Accordion } from '../accordion/Accordion';
import { ActionTile } from '../action-tile/ActionTile';
import { Button } from '../button/Button';
import { IconButton } from '../button/IconButton';
import { SplitButton } from '../button/SplitButton';
import { Chip } from '../chip/Chip';
import { ComboBox } from '../combo-box/ComboBox';
import { NavigationBar } from '../navigation-bar/NavigationBar';
import { SegmentedControl } from '../segmented-control/SegmentedControl';
import { Sidebar } from '../sidebar/Sidebar';
import { Spreadsheet } from '../spreadsheet/Spreadsheet';
import { StatusBadge } from '../status-badge/StatusBadge';
import { Tabs } from '../tabs/Tabs';
import { Tag } from '../tag/Tag';
import { TextInput } from '../text-input/TextInput';
import { Thumbnail } from '../thumbnail/Thumbnail';
import { Tile } from '../tile/Tile';
import { TreeView } from '../tree-view/TreeView';
import { Icon } from './Icon';

const cases: Record<string, (icon: IconSource) => ReactNode> = {
  'Button.Icon': (icon) => (
    <Button>
      <Button.Icon icon={icon} />
      Save
    </Button>
  ),
  IconButton: (icon) => <IconButton icon={icon} aria-label="Confirm" />,
  SplitButton: (icon) => <SplitButton icon={icon}>Save</SplitButton>,
  'Tabs.Icon': (icon) => (
    <Tabs defaultValue="one">
      <Tabs.List>
        <Tabs.Item value="one">
          <Tabs.Icon icon={icon} />
          <Tabs.Label>One</Tabs.Label>
        </Tabs.Item>
      </Tabs.List>
    </Tabs>
  ),
  Thumbnail: (icon) => <Thumbnail icon={icon} />,
  'Thumbnail.Icon': (icon) => (
    <Thumbnail>
      <Thumbnail.Icon icon={icon} />
    </Thumbnail>
  ),
  'Sidebar.Item': (icon) => (
    <Sidebar>
      <Sidebar.Section>
        <Sidebar.Expanded>
          <Sidebar.Item href="/" icon={icon} label="Home" />
        </Sidebar.Expanded>
      </Sidebar.Section>
    </Sidebar>
  ),
  'SegmentedControl.Item': (icon) => (
    <SegmentedControl defaultValue="one">
      <SegmentedControl.Item value="one" icon={icon} aria-label="Done" />
    </SegmentedControl>
  ),
  'SegmentedControl.Icon': (icon) => (
    <SegmentedControl defaultValue="one">
      <SegmentedControl.Item value="one">
        <SegmentedControl.Icon icon={icon} />
        Done
      </SegmentedControl.Item>
    </SegmentedControl>
  ),
  'Spreadsheet.ColumnHeaderIcon': (icon) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Head>
        <Spreadsheet.Row>
          <Spreadsheet.ColumnHeader>
            <Spreadsheet.ColumnHeaderIcon icon={icon} />
            Customers
          </Spreadsheet.ColumnHeader>
        </Spreadsheet.Row>
      </Spreadsheet.Head>
    </Spreadsheet>
  ),
  'Accordion.Icon': (icon) => (
    <Accordion type="single" defaultValue="one">
      <Accordion.Item value="one">
        <Accordion.Trigger>
          <Accordion.Icon icon={icon} />
          Shipping
        </Accordion.Trigger>
        <Accordion.Content>2–4 business days</Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
  'Chip.Icon': (icon) => (
    <Chip>
      <Chip.Action>
        <Chip.Icon icon={icon} />
        <Chip.Label>Warsaw</Chip.Label>
      </Chip.Action>
    </Chip>
  ),
  'Chip.IconButton': (icon) => (
    <Chip>
      <Chip.Label>Warsaw</Chip.Label>
      <Chip.IconButton icon={icon} aria-label="Remove Warsaw" />
    </Chip>
  ),
  'StatusBadge.Icon': (icon) => (
    <StatusBadge>
      <StatusBadge.Icon icon={icon} />
      Passing
    </StatusBadge>
  ),
  Tile: (icon) => <Tile icon={icon} title="Team" description="8 members" />,
  'Tile.Icon': (icon) => <Tile.Icon icon={icon} />,
  ActionTile: (icon) => <ActionTile entity={icon} icon={icon} title="Invite" />,
  'ActionTile.Entity': (icon) => (
    <ActionTile>
      <ActionTile.Entity icon={icon} />
    </ActionTile>
  ),
  'ActionTile.Icon': (icon) => (
    <ActionTile>
      <ActionTile.Icon icon={icon} />
    </ActionTile>
  ),
  'NavigationBar.Icon': (icon) => (
    <NavigationBar.Item href="/">
      <NavigationBar.Icon icon={icon} />
      <NavigationBar.Label>Home</NavigationBar.Label>
    </NavigationBar.Item>
  ),
  'Tag.Icon': (icon) => (
    <Tag>
      <Tag.Icon icon={icon} />
      Done
    </Tag>
  ),
  'TextInput.Icon': (icon) => (
    <TextInput>
      <TextInput.Prefix inner>
        <TextInput.Icon icon={icon} />
      </TextInput.Prefix>
      <TextInput.Input aria-label="Search" />
    </TextInput>
  ),
  'TextInput.ClearButton': (icon) => (
    <TextInput value="Warsaw" onChange={() => {}}>
      <TextInput.Input aria-label="Search" />
      <TextInput.Suffix inner>
        <TextInput.ClearButton icon={icon} />
      </TextInput.Suffix>
    </TextInput>
  ),
  'ComboBox.Icon': (icon) => <ComboBox.Icon icon={icon} />,
  'TreeView.Icon': (icon) => (
    <TreeView aria-label="Files" defaultExpanded={['src']}>
      <TreeView.Branch value="src">
        <TreeView.Row>
          <TreeView.Icon icon={RiArrowRightSLine} expandedIcon={icon} />
          <TreeView.Label>src</TreeView.Label>
        </TreeView.Row>
      </TreeView.Branch>
    </TreeView>
  ),
};

const html = (node: ReactNode) =>
  render(<>{node}</>).container.innerHTML.replace(
    /(_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:)/g,
    'id',
  );

const lazyElement = (element: ReactElement) =>
  ({
    $$typeof: Symbol.for('react.lazy'),
    _payload: Object.assign(Promise.resolve(element), { status: 'fulfilled', value: element }),
    _init: (payload: { value: ReactElement }) => payload.value,
  }) as unknown as IconSource;

describe('Icon', () => {
  describe('component, element and lazy element give the same DOM', () => {
    it.each(Object.entries(cases))('%s', (_, renderCase) => {
      const fromComponent = html(renderCase(RiCheckLine));

      expect(fromComponent).toContain('<svg');
      expect(html(renderCase(<RiCheckLine />))).toBe(fromComponent);
      expect(html(renderCase(lazyElement(<RiCheckLine />)))).toBe(fromComponent);
    });
  });

  describe('icons are hidden from assistive technology', () => {
    it.each(Object.entries(cases))('%s', (_, renderCase) => {
      const { container } = render(<>{renderCase(<RiCheckLine />)}</>);
      const icons = [...container.querySelectorAll('svg')];

      expect(icons.length).toBeGreaterThan(0);
      expect(icons.filter((svg) => !svg.closest('[aria-hidden="true"]'))).toEqual([]);
    });
  });

  describe('element form', () => {
    it('forwards the ref to the svg', () => {
      const ref = createRef<SVGSVGElement>();
      render(<Icon ref={ref} icon={<RiCheckLine />} />);

      expect(ref.current).toBeInstanceOf(SVGSVGElement);
    });

    it('lets a class on the element beat the part class it conflicts with', () => {
      const { container } = render(
        <Icon icon={<RiCheckLine className="size-ws-5" />} className="size-ws-9 shrink-0" />,
      );
      const svg = container.querySelector('svg');

      expect(svg).toHaveClass('size-ws-5', 'shrink-0');
      expect(svg).not.toHaveClass('size-ws-9');
    });

    it('lets attributes on the element beat the part', () => {
      const { container } = render(
        <Icon icon={<RiCheckLine aria-hidden="false" />} aria-hidden="true" focusable="false" />,
      );
      const svg = container.querySelector('svg');

      expect(svg).toHaveAttribute('aria-hidden', 'false');
      expect(svg).toHaveAttribute('focusable', 'false');
    });

    it('passes rest props to the svg', () => {
      const { container } = render(
        <Icon icon={<RiArrowRightSLine />} data-slot="test-icon" aria-hidden="true" />,
      );
      const svg = container.querySelector('svg');

      expect(svg).toHaveAttribute('data-slot', 'test-icon');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('lazy icons', () => {
    it('lets a class on a lazy element beat the part class it conflicts with', () => {
      const { container } = render(
        <Icon
          icon={lazyElement(<RiCheckLine className="size-ws-5" />)}
          className="size-ws-9 shrink-0"
        />,
      );
      const svg = container.querySelector('svg');

      expect(svg).toHaveClass('size-ws-5', 'shrink-0');
      expect(svg).not.toHaveClass('size-ws-9');
    });

    it('forwards the ref and rest props to a lazy element', () => {
      const ref = createRef<SVGSVGElement>();
      render(<Icon ref={ref} icon={lazyElement(<RiCheckLine />)} data-slot="test-icon" />);

      expect(ref.current).toBeInstanceOf(SVGSVGElement);
      expect(ref.current).toHaveAttribute('data-slot', 'test-icon');
    });

    it('renders an icon component loaded with React.lazy once it arrives', async () => {
      let arrive = () => {};
      const LazyIcon = lazy(
        () =>
          new Promise<{ default: typeof RiCheckLine }>((resolve) => {
            arrive = () => resolve({ default: RiCheckLine });
          }),
      );
      const { container } = render(
        <Suspense fallback="Loading">
          <Icon icon={LazyIcon as unknown as IconSource} className="size-ws-9" />
        </Suspense>,
      );
      expect(container).toHaveTextContent('Loading');

      await act(async () => arrive());

      expect(container.querySelector('svg')).toHaveClass('size-ws-9');
    });
  });
});
