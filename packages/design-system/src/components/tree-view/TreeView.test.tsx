import { RiFolderLine, RiFolderOpenLine } from '@remixicon/react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, Profiler, type ReactNode, useEffect, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { compileCss, hasRule } from '../../__tests__/compile-css';
import { TreeView } from './TreeView';
import type { TreeViewProps } from './TreeView.types';

const Files = (props: Partial<TreeViewProps>) => (
  <TreeView aria-label="Files" {...props}>
    <TreeView.Branch value="src">
      <TreeView.Row>
        <TreeView.Icon icon={RiFolderLine} expandedIcon={RiFolderOpenLine} data-testid="src-icon" />
        <TreeView.Label>src</TreeView.Label>
        <TreeView.Suffix>2</TreeView.Suffix>
      </TreeView.Row>
      <TreeView.Group>
        <TreeView.Item value="src/app.tsx">
          <TreeView.Row>
            <TreeView.Label>app.tsx</TreeView.Label>
          </TreeView.Row>
        </TreeView.Item>
        <TreeView.Item value="src/main.tsx">
          <TreeView.Row>
            <TreeView.Label>main.tsx</TreeView.Label>
          </TreeView.Row>
        </TreeView.Item>
      </TreeView.Group>
    </TreeView.Branch>
    <TreeView.Item value="package.json">
      <TreeView.Row>
        <TreeView.Label>package.json</TreeView.Label>
      </TreeView.Row>
    </TreeView.Item>
    <TreeView.Branch value="private" disabled>
      <TreeView.Row>
        <TreeView.Label>private</TreeView.Label>
      </TreeView.Row>
      <TreeView.Group>
        <TreeView.Item value="private/keys.json">
          <TreeView.Row>
            <TreeView.Label>keys.json</TreeView.Label>
          </TreeView.Row>
        </TreeView.Item>
      </TreeView.Group>
    </TreeView.Branch>
    <TreeView.Item value="README.md">
      <TreeView.Row>
        <TreeView.Label>README.md</TreeView.Label>
      </TreeView.Row>
    </TreeView.Item>
  </TreeView>
);

const item = (name: string) => screen.getByRole('treeitem', { name });

const tabOutAndBackIn = async () => {
  act(() => (document.activeElement as HTMLElement).blur());
  await userEvent.tab();
};

describe('TreeView', () => {
  describe('Rendering', () => {
    it('matches the snapshot, rendered first so the ids React generates stay stable', () => {
      const { container } = render(<Files defaultExpanded={['src']} defaultValue="src/app.tsx" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('renders a named tree', () => {
      render(<Files />);
      expect(screen.getByRole('tree', { name: 'Files' })).toBeInTheDocument();
    });

    it('names each item by its label alone, not the items in its group', () => {
      render(<Files defaultExpanded={['src']} />);
      expect(item('src')).toBeInTheDocument();
    });

    it("points the description at the suffix's own id when it has one", () => {
      render(
        <TreeView aria-label="Files">
          <TreeView.Item value="src">
            <TreeView.Row>
              <TreeView.Label>src</TreeView.Label>
              <TreeView.Suffix id="src-count">2</TreeView.Suffix>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      expect(item('src')).toHaveAttribute('aria-describedby', 'src-count');
      expect(item('src')).toHaveAccessibleDescription('2');
    });

    it("keeps the label's own id and still names the item by its label", () => {
      render(
        <TreeView aria-label="Files">
          <TreeView.Item value="src">
            <TreeView.Row>
              <TreeView.Label id="src-name">src</TreeView.Label>
              <TreeView.Suffix>2</TreeView.Suffix>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      expect(item('src')).toBeInTheDocument();
      expect(screen.getByText('src').closest('[data-slot="tree-view-label"]')).toHaveAttribute(
        'id',
        'src-name',
      );
    });

    it('names an item by label HTML given through dangerouslySetInnerHTML, with its own id', () => {
      render(
        <TreeView aria-label="Files">
          <TreeView.Item value="readme">
            <TreeView.Row>
              <TreeView.Label
                id="readme-name"
                dangerouslySetInnerHTML={{ __html: '<b>README</b>.md' }}
              />
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      expect(item('README.md')).toBeInTheDocument();
    });

    it('names each item by its label in the server HTML, with or without its own id', () => {
      const container = document.createElement('div');
      container.innerHTML = renderToString(
        <TreeView aria-label="Files" defaultExpanded={['src']}>
          <TreeView.Branch value="src">
            <TreeView.Row>
              <TreeView.Label id="src-name">src</TreeView.Label>
              <TreeView.Suffix>2</TreeView.Suffix>
            </TreeView.Row>
            <TreeView.Group>
              <TreeView.Item value="src/app.tsx">
                <TreeView.Row>
                  <TreeView.Label>app.tsx</TreeView.Label>
                </TreeView.Row>
              </TreeView.Item>
            </TreeView.Group>
          </TreeView.Branch>
        </TreeView>,
      );
      document.body.append(container);
      try {
        expect(within(container).getByRole('treeitem', { name: 'src' })).toBeInTheDocument();
        expect(within(container).getByRole('treeitem', { name: 'app.tsx' })).toBeInTheDocument();
        expect(container.querySelector('#src-name')).toHaveTextContent('src');
      } finally {
        container.remove();
      }
    });

    it('reads the suffix as the description, after the name', () => {
      render(<Files />);
      expect(item('src')).toHaveAccessibleDescription('2');
      expect(item('package.json')).not.toHaveAttribute('aria-describedby');
    });

    it('marks a branch with aria-expanded and a leaf with aria-selected', () => {
      render(<Files />);
      expect(item('src')).toHaveAttribute('aria-expanded', 'false');
      expect(item('src')).not.toHaveAttribute('aria-selected');
      expect(item('package.json')).toHaveAttribute('aria-selected', 'false');
    });

    it('sets aria-level by depth', () => {
      render(<Files defaultExpanded={['src']} />);
      expect(item('src')).toHaveAttribute('aria-level', '1');
      expect(item('app.tsx')).toHaveAttribute('aria-level', '2');
    });

    it('renders no group while its item is shut', () => {
      render(<Files />);
      expect(screen.queryByRole('treeitem', { name: 'app.tsx' })).not.toBeInTheDocument();
      expect(screen.queryByRole('group')).not.toBeInTheDocument();
    });

    it('sets data-slot on every part', () => {
      const { container } = render(<Files defaultExpanded={['src']} />);
      for (const slot of [
        'tree-view',
        'tree-view-branch',
        'tree-view-item',
        'tree-view-row',
        'tree-view-row-chevron',
        'tree-view-icon',
        'tree-view-label',
        'tree-view-suffix',
        'tree-view-group',
      ])
        expect(container.querySelector(`[data-slot="${slot}"]`)).toBeInTheDocument();
    });

    it('folds a branch whose row and group sit in components of their own', async () => {
      const FolderRow = ({ name }: { name: string }) => (
        <TreeView.Row>
          <TreeView.Label>{name}</TreeView.Label>
        </TreeView.Row>
      );
      const Contents = ({ children }: { children: ReactNode }) => (
        <TreeView.Group>{children}</TreeView.Group>
      );
      render(
        <TreeView aria-label="Files" defaultExpanded={['src']}>
          <TreeView.Branch value="src">
            <FolderRow name="src" />
            <Contents>
              <TreeView.Item value="src/app.tsx">
                <TreeView.Row>
                  <TreeView.Label>app.tsx</TreeView.Label>
                </TreeView.Row>
              </TreeView.Item>
            </Contents>
          </TreeView.Branch>
        </TreeView>,
      );
      expect(item('src')).toHaveAttribute('aria-expanded', 'true');
      expect(item('app.tsx')).toHaveAttribute('aria-level', '2');
    });

    it('throws when a group is not inside a branch', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() =>
        render(
          <TreeView aria-label="Files">
            <TreeView.Item value="src">
              <TreeView.Row>
                <TreeView.Label>src</TreeView.Label>
              </TreeView.Row>
              <TreeView.Group />
            </TreeView.Item>
          </TreeView>,
        ),
      ).toThrow('TreeView.Group must be used within a <TreeView.Branch>');
      vi.mocked(console.error).mockRestore();
    });

    it.each([
      ['TreeView.Label', <TreeView.Label key="label">src</TreeView.Label>],
      ['TreeView.Icon', <TreeView.Icon key="icon" icon={RiFolderLine} />],
      ['TreeView.Suffix', <TreeView.Suffix key="suffix">2</TreeView.Suffix>],
    ])('throws when %s is not inside a row', (part, element) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() =>
        render(
          <TreeView aria-label="Files">
            <TreeView.Item value="src">{element}</TreeView.Item>
          </TreeView>,
        ),
      ).toThrow(`${part} must be used within a <TreeView.Row>`);
      vi.mocked(console.error).mockRestore();
    });

    it('swaps to expandedIcon while the group is open', async () => {
      render(<Files />);
      const icon = () => item('src').querySelector('[data-slot="tree-view-icon"]');
      const closedIcon = icon();
      expect(closedIcon).toBeInTheDocument();
      await userEvent.click(screen.getByText('src'));
      expect(icon()).toBeInTheDocument();
      expect(closedIcon).not.toBeInTheDocument();
    });
  });

  describe('Props', () => {
    it('merges className and passes rest props to the root', () => {
      render(<Files className="custom" data-testid="tree" aria-describedby="hint" />);
      const tree = screen.getByTestId('tree');
      expect(tree).toHaveClass('flex', 'custom');
      expect(tree).toHaveAttribute('aria-describedby', 'hint');
    });

    it('passes className, data-* and aria-* to every part', () => {
      const rest = (part: string) => ({
        className: `custom-${part}`,
        'data-testid': part,
        'aria-busy': true,
      });
      render(
        <TreeView aria-label="Files" defaultExpanded={['src']}>
          <TreeView.Branch value="src" {...rest('branch')}>
            <TreeView.Row {...rest('row')}>
              <TreeView.Icon icon={RiFolderLine} {...rest('icon')} />
              <TreeView.Label {...rest('label')}>src</TreeView.Label>
              <TreeView.Suffix {...rest('suffix')}>2</TreeView.Suffix>
            </TreeView.Row>
            <TreeView.Group {...rest('group')}>
              <TreeView.Item value="src/app.tsx" {...rest('item')}>
                <TreeView.Row>
                  <TreeView.Label>app.tsx</TreeView.Label>
                </TreeView.Row>
              </TreeView.Item>
            </TreeView.Group>
          </TreeView.Branch>
        </TreeView>,
      );
      for (const part of ['branch', 'row', 'icon', 'label', 'suffix', 'group', 'item']) {
        const element = screen.getByTestId(part);
        expect(element).toHaveClass(`custom-${part}`);
        expect(element).toHaveAttribute('aria-busy', 'true');
      }
    });

    it("forwards the icon's ref to its svg", () => {
      const ref = createRef<SVGSVGElement>();
      render(
        <TreeView aria-label="Files">
          <TreeView.Item value="src">
            <TreeView.Row>
              <TreeView.Icon ref={ref} icon={RiFolderLine} />
              <TreeView.Label>src</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      expect(ref.current).toBeInstanceOf(SVGSVGElement);
    });

    it('throws when an item is used outside a TreeView', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        expect(() => render(<TreeView.Item value="a" />)).toThrow(
          'useTreeViewContext must be used within a <TreeView>',
        );
      } finally {
        spy.mockRestore();
      }
    });
  });

  describe('Interaction', () => {
    it('folds a branch open and shut on click', async () => {
      const onExpandedChange = vi.fn();
      render(<Files onExpandedChange={onExpandedChange} />);
      await userEvent.click(screen.getByText('src'));
      expect(item('src')).toHaveAttribute('aria-expanded', 'true');
      expect(onExpandedChange).toHaveBeenLastCalledWith(['src']);
      await userEvent.click(screen.getByText('src'));
      expect(item('src')).toHaveAttribute('aria-expanded', 'false');
    });

    it('selects a leaf on click', async () => {
      const onValueChange = vi.fn();
      render(<Files onValueChange={onValueChange} />);
      await userEvent.click(screen.getByText('package.json'));
      expect(item('package.json')).toHaveAttribute('aria-selected', 'true');
      expect(onValueChange).toHaveBeenCalledWith('package.json');
    });

    it('keeps the controlled value and still fires onValueChange', async () => {
      const onValueChange = vi.fn();
      render(<Files value="README.md" onValueChange={onValueChange} />);
      await userEvent.click(screen.getByText('package.json'));
      expect(onValueChange).toHaveBeenCalledWith('package.json');
      expect(item('README.md')).toHaveAttribute('aria-selected', 'true');
      expect(item('package.json')).toHaveAttribute('aria-selected', 'false');
    });

    it('selects nothing with value "", even next to an item whose value is ""', () => {
      render(
        <TreeView aria-label="Files" value="">
          <TreeView.Item value="">
            <TreeView.Row>
              <TreeView.Label>Untitled</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      expect(item('Untitled')).toHaveAttribute('aria-selected', 'false');
    });

    it('keeps the controlled expanded and still fires onExpandedChange', async () => {
      const onExpandedChange = vi.fn();
      render(<Files expanded={[]} onExpandedChange={onExpandedChange} />);
      await userEvent.click(screen.getByText('src'));
      expect(onExpandedChange).toHaveBeenCalledWith(['src']);
      expect(item('src')).toHaveAttribute('aria-expanded', 'false');
    });

    it('folds a branch whose row has its own data-slot and sits in a wrapper', async () => {
      render(
        <TreeView aria-label="Files">
          <TreeView.Branch value="src">
            <div>
              <TreeView.Row data-slot="file-row">
                <TreeView.Label>src</TreeView.Label>
              </TreeView.Row>
            </div>
            <TreeView.Group>
              <TreeView.Item value="src/app.tsx">
                <TreeView.Row>
                  <TreeView.Label>app.tsx</TreeView.Label>
                </TreeView.Row>
              </TreeView.Item>
            </TreeView.Group>
          </TreeView.Branch>
        </TreeView>,
      );
      await userEvent.click(screen.getByText('src'));
      expect(item('src')).toHaveAttribute('aria-expanded', 'true');
      await userEvent.click(screen.getByText('app.tsx'));
      expect(item('app.tsx')).toHaveAttribute('aria-selected', 'true');
    });

    it('does not fold a disabled branch', async () => {
      const onExpandedChange = vi.fn();
      render(<Files onExpandedChange={onExpandedChange} />);
      await userEvent.click(screen.getByText('private'));
      expect(item('private')).toHaveAttribute('aria-expanded', 'false');
      expect(item('private')).toHaveAttribute('aria-disabled', 'true');
      expect(onExpandedChange).not.toHaveBeenCalled();
    });
  });

  describe('Keyboard', () => {
    it('enters on the first item when nothing is selected', async () => {
      render(<Files />);
      await userEvent.tab();
      expect(item('src')).toHaveFocus();
    });

    it('keeps the focus on the list when the tree has no items', async () => {
      render(<TreeView aria-label="Files" />);
      await userEvent.tab();
      expect(screen.getByRole('tree')).toHaveFocus();
    });

    it('puts no item in the Tab order, so the tree is one tab stop', () => {
      render(<Files defaultExpanded={['src']} defaultValue="README.md" />);
      expect(screen.getAllByRole('treeitem').filter((el) => el.tabIndex === 0)).toHaveLength(0);
    });

    it('enters on the selected item', async () => {
      render(<Files defaultValue="README.md" />);
      await userEvent.tab();
      expect(item('README.md')).toHaveFocus();
    });

    it('enters on the last focused item', async () => {
      render(<Files defaultValue="README.md" />);
      await userEvent.tab();
      await userEvent.keyboard('{Home}{ArrowDown}');
      await tabOutAndBackIn();
      expect(item('package.json')).toHaveFocus();
    });

    it('leaves with Shift+Tab instead of landing back in the tree', async () => {
      render(
        <>
          <button type="button">Before</button>
          <Files defaultValue="README.md" />
        </>,
      );
      await userEvent.tab();
      await userEvent.tab();
      expect(item('README.md')).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
    });

    it('enters on the first item while the selected one is in a shut folder', async () => {
      render(<Files expanded={[]} value="src/app.tsx" />);
      await userEvent.tab();
      expect(item('src')).toHaveFocus();
    });

    it('forgets the last focused item when the selection changes, even back to an old one', async () => {
      const { rerender } = render(<Files value="README.md" />);
      await userEvent.tab();
      await userEvent.keyboard('{Home}');
      expect(item('src')).toHaveFocus();
      rerender(<Files value="package.json" />);
      rerender(<Files value="README.md" />);
      await tabOutAndBackIn();
      expect(item('README.md')).toHaveFocus();
    });

    it('moves the focus to the parent, not the page body, when the focused item goes', async () => {
      const { rerender } = render(<Files expanded={['src']} value="README.md" />);
      await userEvent.tab();
      await userEvent.keyboard('{Home}{ArrowDown}');
      expect(item('app.tsx')).toHaveFocus();
      rerender(<Files expanded={[]} value="README.md" />);
      await act(async () => {});
      expect(item('src')).toHaveFocus();
    });

    it('moves the focus to the next item when a stateful child removes the focused one', async () => {
      let removeChangelog = () => {};
      const Rest = () => {
        const [shown, setShown] = useState(true);
        useEffect(() => {
          removeChangelog = () => setShown(false);
        }, []);
        return shown ? (
          <TreeView.Item value="CHANGELOG.md">
            <TreeView.Row>
              <TreeView.Label>CHANGELOG.md</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        ) : null;
      };
      render(
        <TreeView aria-label="Files">
          <TreeView.Item value="README.md">
            <TreeView.Row>
              <TreeView.Label>README.md</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
          <Rest />
          <TreeView.Item value="LICENSE">
            <TreeView.Row>
              <TreeView.Label>LICENSE</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(item('CHANGELOG.md')).toHaveFocus();
      await act(async () => removeChangelog());
      expect(item('LICENSE')).toHaveFocus();
    });

    it('passes over an item hidden in the same render that removes the focused one', async () => {
      const Rest = ({ removed }: { removed: boolean }) => (
        <TreeView aria-label="Files">
          {!removed && (
            <TreeView.Item value="CHANGELOG.md">
              <TreeView.Row>
                <TreeView.Label>CHANGELOG.md</TreeView.Label>
              </TreeView.Row>
            </TreeView.Item>
          )}
          <TreeView.Item value="README.md" hidden={removed}>
            <TreeView.Row>
              <TreeView.Label>README.md</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
          <TreeView.Item value="LICENSE">
            <TreeView.Row>
              <TreeView.Label>LICENSE</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>
      );
      const { rerender } = render(<Rest removed={false} />);
      await userEvent.tab();
      expect(item('CHANGELOG.md')).toHaveFocus();
      rerender(<Rest removed />);
      await act(async () => {});
      expect(item('LICENSE')).toHaveFocus();
    });

    it('moves the focus to the list when the last item goes', async () => {
      const Single = ({ shown }: { shown: boolean }) => (
        <TreeView aria-label="Files">
          {shown && (
            <TreeView.Item value="README.md">
              <TreeView.Row>
                <TreeView.Label>README.md</TreeView.Label>
              </TreeView.Row>
            </TreeView.Item>
          )}
        </TreeView>
      );
      const { rerender } = render(<Single shown />);
      await userEvent.tab();
      expect(item('README.md')).toHaveFocus();
      rerender(<Single shown={false} />);
      await act(async () => {});
      expect(screen.getByRole('tree')).toHaveFocus();
    });

    it('skips a hidden item on entry and with the arrows where checkVisibility is missing (Safari < 17.4)', async () => {
      render(
        <TreeView aria-label="Files" defaultValue="CHANGELOG.md">
          {['README.md', 'CHANGELOG.md', 'LICENSE'].map((name) => (
            <TreeView.Item key={name} value={name} hidden={name === 'CHANGELOG.md'}>
              <TreeView.Row>
                <TreeView.Label>{name}</TreeView.Label>
              </TreeView.Row>
            </TreeView.Item>
          ))}
        </TreeView>,
      );
      await userEvent.tab();
      expect(item('README.md')).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(item('LICENSE')).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      expect(item('README.md')).toHaveFocus();
    });

    it('skips an item a stylesheet hides, as the browser reports it', async () => {
      Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
        configurable: true,
        value(this: HTMLElement) {
          return !this.classList.contains('is-filtered-out');
        },
      });
      try {
        render(
          <TreeView aria-label="Files">
            {['README.md', 'CHANGELOG.md', 'LICENSE'].map((name) => (
              <TreeView.Item
                key={name}
                value={name}
                className={name === 'CHANGELOG.md' ? 'is-filtered-out' : undefined}
              >
                <TreeView.Row>
                  <TreeView.Label>{name}</TreeView.Label>
                </TreeView.Row>
              </TreeView.Item>
            ))}
          </TreeView>,
        );
        await userEvent.tab();
        await userEvent.keyboard('{ArrowDown}');
        expect(item('LICENSE')).toHaveFocus();
      } finally {
        delete (HTMLElement.prototype as Partial<HTMLElement>).checkVisibility;
      }
    });

    it('types ahead with a letter typed through Option or AltGr', async () => {
      render(
        <TreeView aria-label="Cities">
          <TreeView.Item value="gdansk">
            <TreeView.Row>
              <TreeView.Label>Gdańsk</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
          <TreeView.Item value="lodz">
            <TreeView.Row>
              <TreeView.Label>Łódź</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      await userEvent.tab();
      await userEvent.keyboard('{Alt>}ł{/Alt}');
      expect(item('Łódź')).toHaveFocus();
    });

    it('moves with the arrow keys without re-rendering', async () => {
      const onRender = vi.fn();
      render(
        <Profiler id="tree" onRender={onRender}>
          <Files defaultExpanded={['src']} />
        </Profiler>,
      );
      await userEvent.tab();
      onRender.mockClear();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{End}');
      expect(item('README.md')).toHaveFocus();
      expect(onRender).not.toHaveBeenCalled();
    });

    it('enters on an item selected from outside', async () => {
      const { rerender } = render(<Files value="" />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(item('package.json')).toHaveFocus();
      rerender(<Files value="README.md" />);
      await tabOutAndBackIn();
      expect(item('README.md')).toHaveFocus();
    });

    it('moves with ArrowDown and ArrowUp', async () => {
      render(<Files />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(item('package.json')).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      expect(item('src')).toHaveFocus();
    });

    it('opens with ArrowRight, then moves into the group', async () => {
      render(<Files />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      expect(item('src')).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{ArrowRight}');
      expect(item('app.tsx')).toHaveFocus();
    });

    it('moves to the parent with ArrowLeft, then shuts it', async () => {
      render(<Files defaultExpanded={['src']} defaultValue="src/main.tsx" />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowLeft}');
      expect(item('src')).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(item('src')).toHaveAttribute('aria-expanded', 'false');
    });

    it('keeps the focus on an open branch whose group is empty', async () => {
      render(
        <TreeView aria-label="Files" defaultExpanded={['empty']}>
          <TreeView.Branch value="empty">
            <TreeView.Row>
              <TreeView.Label>empty</TreeView.Label>
            </TreeView.Row>
            <TreeView.Group />
          </TreeView.Branch>
          <TreeView.Item value="next">
            <TreeView.Row>
              <TreeView.Label>next</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      expect(item('empty')).toHaveFocus();
    });

    it('leaves Alt, Ctrl and Cmd chords to the browser', async () => {
      render(<Files defaultExpanded={['src']} defaultValue="src/app.tsx" />);
      await userEvent.tab();
      await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
      expect(item('app.tsx')).toHaveFocus();
    });

    it('jumps with Home and End', async () => {
      render(<Files />);
      await userEvent.tab();
      await userEvent.keyboard('{End}');
      expect(item('README.md')).toHaveFocus();
      await userEvent.keyboard('{Home}');
      expect(item('src')).toHaveFocus();
    });

    it('selects a leaf with Enter and folds a branch with Space', async () => {
      const onValueChange = vi.fn();
      render(<Files onValueChange={onValueChange} />);
      await userEvent.tab();
      await userEvent.keyboard(' ');
      expect(item('src')).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{End}{Enter}');
      expect(onValueChange).toHaveBeenCalledWith('README.md');
    });

    it('types ahead to the next item starting with the letter', async () => {
      render(<Files />);
      await userEvent.tab();
      await userEvent.keyboard('r');
      expect(item('README.md')).toHaveFocus();
    });

    it('types ahead to an item named by several ids in its aria-labelledby', async () => {
      render(
        <TreeView aria-label="Files">
          <TreeView.Item value="LICENSE">
            <TreeView.Row>
              <TreeView.Label>LICENSE</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
          <TreeView.Item value="README.md" aria-labelledby="readme-name readme-kind">
            <TreeView.Row>
              <TreeView.Label id="readme-name">README.md</TreeView.Label>
              <span id="readme-kind">Markdown</span>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      await userEvent.tab();
      await userEvent.keyboard('r');
      expect(item('README.md Markdown')).toHaveFocus();
    });

    it('moves the tab stop to the first item when its own item is folded away', async () => {
      const { rerender } = render(<Files expanded={['src']} defaultValue="src/app.tsx" />);
      rerender(<Files expanded={[]} defaultValue="src/app.tsx" />);
      await userEvent.tab();
      expect(item('src')).toHaveFocus();
    });

    it('moves from an item in a disabled open branch to the branch, which stays open', async () => {
      render(<Files defaultExpanded={['private']} />);
      await userEvent.tab();
      await userEvent.keyboard('{End}{ArrowUp}');
      expect(item('keys.json')).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(item('private')).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}{Enter}');
      expect(item('private')).toHaveFocus();
      expect(item('private')).toHaveAttribute('aria-expanded', 'true');
    });

    it('moves from a nested disabled open branch to its parent', async () => {
      render(
        <TreeView aria-label="Files" defaultExpanded={['src', 'src/vendor']}>
          <TreeView.Branch value="src">
            <TreeView.Row>
              <TreeView.Label>src</TreeView.Label>
            </TreeView.Row>
            <TreeView.Group>
              <TreeView.Branch value="src/vendor" disabled>
                <TreeView.Row>
                  <TreeView.Label>vendor</TreeView.Label>
                </TreeView.Row>
                <TreeView.Group>
                  <TreeView.Item value="src/vendor/lib.js">
                    <TreeView.Row>
                      <TreeView.Label>lib.js</TreeView.Label>
                    </TreeView.Row>
                  </TreeView.Item>
                </TreeView.Group>
              </TreeView.Branch>
            </TreeView.Group>
          </TreeView.Branch>
        </TreeView>,
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(item('vendor')).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(item('src')).toHaveFocus();
      expect(item('vendor')).toHaveAttribute('aria-expanded', 'true');
    });

    it('does not select a disabled leaf by Enter, Space or click', async () => {
      const onValueChange = vi.fn();
      render(
        <TreeView aria-label="Files" onValueChange={onValueChange}>
          <TreeView.Item value="archive.md" disabled>
            <TreeView.Row>
              <TreeView.Label>archive.md</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView>,
      );
      await userEvent.tab();
      await userEvent.keyboard('{Enter} ');
      await userEvent.click(screen.getByText('archive.md'));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(item('archive.md')).toHaveAttribute('aria-selected', 'false');
    });
  });

  describe('Styles', () => {
    it('has a stylesheet rule for every class it renders, each written whole for Tailwind to find', () => {
      const { container } = render(<Files defaultExpanded={['src']} defaultValue="src/app.tsx" />);
      const classes = new Set(
        Array.from(container.querySelectorAll('[class]'), (el) => [...el.classList]).flat(),
      );
      const css = compileCss('index.css');
      expect([...classes].filter((cls) => !hasRule(css, cls))).toEqual([]);
    }, 60_000);
  });
});
