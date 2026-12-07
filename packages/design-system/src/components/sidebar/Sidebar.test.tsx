import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Sidebar } from './Sidebar';
import { useSidebar } from './Sidebar.context';
import { SidebarProvider } from './SidebarProvider';

describe('Sidebar', () => {
  describe('Root behavior', () => {
    describe('Basic rendering', () => {
      it('should render children', () => {
        render(
          <Sidebar>
            <div>Test content</div>
          </Sidebar>,
        );
        expect(screen.getByText('Test content')).toBeInTheDocument();
      });

      it('should apply custom className', () => {
        const { container } = render(
          <Sidebar className="custom-class">
            <div>Content</div>
          </Sidebar>,
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('custom-class');
      });

      // Figma's Sidebar: the page's white with a subtle line on its right edge.
      it("is Figma's default: white, with a subtle line on its right edge", () => {
        const { container } = render(
          <Sidebar>
            <div>Test content</div>
          </Sidebar>,
        );
        const root = container.querySelector('[data-slot="sidebar"]');
        expect(root).toHaveClass('bg-ws-static-foreground', 'border-r', 'border-ws-static-subtle');
      });
    });

    describe('Sidebar.Item suffix and Sidebar.Footer', () => {
      const renderNav = (collapsed = false) =>
        render(
          <Sidebar collapsed={collapsed}>
            <Sidebar.Group>
              <Sidebar.Item href="#" label="Inbox" suffix="3" />
            </Sidebar.Group>
            <Sidebar.Footer data-testid="footer">Account</Sidebar.Footer>
          </Sidebar>,
        );

      it('puts the suffix on the row edge, after a label that takes the rest', () => {
        renderNav();
        const suffix = screen.getByText('3');
        expect(suffix).toHaveAttribute('data-slot', 'sidebar-item-suffix');
        expect(suffix).toHaveClass('shrink-0', 'text-ws-static-subtle');
        expect(screen.getByText('Inbox')).toHaveClass('flex-1', 'truncate');
      });

      it('shows a shortcut only on hover or keyboard focus with suffixOnHover', () => {
        render(
          <Sidebar>
            <Sidebar.Group>
              <Sidebar.Item href="#" label="Inbox" suffix="⌘1" suffixOnHover />
              <Sidebar.Item href="#" label="Drafts" suffix="3" />
            </Sidebar.Group>
          </Sidebar>,
        );
        expect(screen.getByText('⌘1')).toHaveClass(
          'opacity-0',
          'group-hover/sidebar-item:opacity-100',
          'group-focus-visible/sidebar-item:opacity-100',
        );
        expect(screen.getByText('3')).not.toHaveClass('opacity-0');
      });

      // Unmounting the label and the suffix resized the row mid-collapse; they fade instead.
      it('keeps the label and the suffix mounted and faded out when collapsed', () => {
        renderNav(true);
        expect(screen.getByText('Inbox')).toHaveClass('opacity-0');
        expect(screen.getByText('3')).toHaveClass('opacity-0');
      });

      it('keeps a hover-only suffix hidden when collapsed', () => {
        render(
          <Sidebar collapsed>
            <Sidebar.Group>
              <Sidebar.Item href="#" label="Inbox" suffix="⌘1" suffixOnHover />
            </Sidebar.Group>
          </Sidebar>,
        );
        expect(screen.getByText('⌘1')).toHaveClass('opacity-0');
        expect(screen.getByText('⌘1')).not.toHaveClass('group-hover/sidebar-item:opacity-100');
      });

      // Collapsed padding once centred the icon 1px off its expanded place, so it drifted on a toggle.
      it('keeps the icon in place: the same left padding on the item and the rail in both modes', () => {
        const paddings = (surface: 'page' | 'frame', collapsed: boolean) => {
          const { container, unmount } = render(
            <Sidebar collapsed={collapsed} surface={surface}>
              <Sidebar.Group>
                <Sidebar.Item href="#" label="Inbox" />
              </Sidebar.Group>
            </Sidebar>,
          );
          const left = (element: Element | null) =>
            element?.className.split(' ').filter((name) => /^(pl|px)-/.test(name));
          const result = [
            left(container.querySelector('[data-slot="sidebar"]')),
            left(container.querySelector('[data-slot="sidebar-item"]')),
          ];
          unmount();
          return result;
        };
        expect(paddings('page', true)).toEqual(paddings('page', false));
        expect(paddings('frame', true)).toEqual(paddings('frame', false));
      });

      it('keeps the same item element and name across a toggle', async () => {
        const user = userEvent.setup();
        render(
          <Sidebar>
            <Sidebar.Group>
              <Sidebar.Item href="#" label="Inbox" />
            </Sidebar.Group>
            <Sidebar.Trigger />
          </Sidebar>,
        );
        const label = screen.getByText('Inbox');

        await user.click(screen.getByRole('button'));

        expect(screen.getByText('Inbox')).toBe(label);
        expect(screen.getByRole('link', { name: 'Inbox' })).toBeInTheDocument();
      });

      it('pins the footer to the bottom with the section inset', () => {
        renderNav();
        const footer = screen.getByTestId('footer');
        expect(footer).toHaveAttribute('data-slot', 'sidebar-footer');
        expect(footer).toHaveClass('mt-auto', 'w-full', 'shrink-0');
      });

      // A tree once came out with a hand-drawn guide line; Figma's Level 1 is indent only.
      const renderNested = (collapsed = false) =>
        render(
          <Sidebar collapsed={collapsed}>
            <Sidebar.Group>
              <Sidebar.Item href="#" label="Important" nested />
            </Sidebar.Group>
          </Sidebar>,
        );

      it('indents a nested item so its icon starts under the parent label', () => {
        renderNested();
        expect(screen.getByRole('link', { name: 'Important' })).toHaveClass(
          'pl-[calc(var(--spacing-ws-5)*2+var(--spacing-ws-10))]',
        );
      });

      it('lines a nested item up with the rest when collapsed', () => {
        renderNested(true);
        expect(screen.getByRole('link', { name: 'Important' }).className).not.toMatch(/pl-\[/);
      });
    });

    describe('Uncontrolled mode', () => {
      it('should start expanded by default', () => {
        const { container } = render(
          <Sidebar>
            <div>Content</div>
          </Sidebar>,
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveAttribute('data-state', 'expanded');
      });

      it('should start collapsed when defaultCollapsed is true', () => {
        const { container } = render(
          <Sidebar defaultCollapsed>
            <div>Content</div>
          </Sidebar>,
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveAttribute('data-state', 'collapsed');
      });

      it('should call onCollapsedChange when state changes', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();
        render(
          <Sidebar onCollapsedChange={handleChange}>
            <Sidebar.Trigger />
          </Sidebar>,
        );
        const trigger = screen.getByRole('button');
        await user.click(trigger);
        expect(handleChange).toHaveBeenCalledWith(true);
      });
    });

    describe('Controlled mode', () => {
      it('should respect collapsed prop when true', () => {
        const { container } = render(
          <Sidebar collapsed>
            <div>Content</div>
          </Sidebar>,
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveAttribute('data-state', 'collapsed');
      });

      it('should respect collapsed prop when false', () => {
        const { container } = render(
          <Sidebar collapsed={false}>
            <div>Content</div>
          </Sidebar>,
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveAttribute('data-state', 'expanded');
      });

      it('should call onCollapsedChange when toggled', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();
        render(
          <Sidebar collapsed={false} onCollapsedChange={handleChange}>
            <Sidebar.Trigger />
          </Sidebar>,
        );
        const trigger = screen.getByRole('button');
        await user.click(trigger);
        expect(handleChange).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('Sidebar.Group', () => {
    // A collapsed rail once centred its items 5px left of the trigger: the scroll gutter stayed.
    it('keeps collapsed content on the rail centre line, with no bar gutter', () => {
      const nav = (collapsed: boolean) => (
        <Sidebar collapsed={collapsed}>
          <Sidebar.Content>
            <Sidebar.Item href="#" label="Inbox" />
          </Sidebar.Content>
        </Sidebar>
      );
      const { container, rerender } = render(nav(true));
      const viewport = () => container.querySelector('[data-slot="scroll-area-viewport"]');
      expect(viewport()).not.toHaveClass('pr-ws-6');
      rerender(nav(false));
      expect(viewport()).toHaveClass('pr-ws-6');
    });

    // The header and footer keep their content in both modes; collapsed they cut it at the rail.
    it('clips a collapsed header and footer to the rail', () => {
      const shell = (collapsed: boolean) => (
        <Sidebar collapsed={collapsed}>
          <Sidebar.Header data-testid="header">Mark</Sidebar.Header>
          <Sidebar.Footer data-testid="footer">Account</Sidebar.Footer>
        </Sidebar>
      );
      const { rerender } = render(shell(true));
      const clip = '[clip-path:inset(calc(var(--spacing-ws-3)*-1))]';
      expect(screen.getByTestId('header')).toHaveClass(clip);
      expect(screen.getByTestId('footer')).toHaveClass(clip);
      rerender(shell(false));
      expect(screen.getByTestId('header')).not.toHaveClass(clip);
      expect(screen.getByTestId('footer')).not.toHaveClass(clip);
    });

    // A taller trigger and padding on the consumer's row once made the collapsed header taller.
    it('gives the header one height in both modes: its own padding, one trigger size', () => {
      const shell = (collapsed: boolean) => (
        <Sidebar collapsed={collapsed}>
          <Sidebar.Header data-testid="header">
            <Sidebar.Trigger />
          </Sidebar.Header>
        </Sidebar>
      );
      const { rerender } = render(shell(false));
      const sizes = () =>
        screen
          .getByRole('button')
          .className.split(' ')
          .filter((name) => /^(size|h|w)-/.test(name));
      const expanded = sizes();
      expect(screen.getByTestId('header')).toHaveClass('py-ws-3');
      rerender(shell(true));
      expect(screen.getByTestId('header')).toHaveClass('py-ws-3');
      expect(sizes()).toEqual(expanded);
    });

    it('lays the header out as a row whose content, not the trigger, takes the free width', () => {
      render(
        <Sidebar>
          <Sidebar.Header data-testid="header">
            <div>Northwind</div>
            <Sidebar.Trigger />
          </Sidebar.Header>
        </Sidebar>,
      );
      expect(screen.getByTestId('header')).toHaveClass(
        'flex',
        'items-center',
        '[&>:not([data-slot=sidebar-trigger])]:flex-1',
        '[&>:not([data-slot=sidebar-trigger])]:min-w-0',
      );
      expect(screen.getByRole('button').parentElement).toBe(screen.getByTestId('header'));
    });

    it('keeps its content mounted in both modes', async () => {
      const user = userEvent.setup();
      render(
        <Sidebar>
          <Sidebar.Group>
            <div>Workspace</div>
          </Sidebar.Group>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      const content = screen.getByText('Workspace');

      await user.click(screen.getByRole('button'));

      expect(screen.getByText('Workspace')).toBe(content);
    });

    describe('title', () => {
      it('names the group and renders the heading', () => {
        render(
          <Sidebar>
            <Sidebar.Group>
              <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
              <Sidebar.Item href="#" label="Payments" />
            </Sidebar.Group>
          </Sidebar>,
        );
        const group = screen.getByRole('group', { name: 'Products' });
        expect(group).toHaveAttribute('data-slot', 'sidebar-group');
        expect(group).toContainElement(screen.getByRole('link', { name: 'Payments' }));
      });

      it('is no group role without a title', () => {
        render(
          <Sidebar>
            <Sidebar.Group data-testid="group">
              <Sidebar.Item href="#" label="Payments" />
            </Sidebar.Group>
          </Sidebar>,
        );
        expect(screen.getByTestId('group')).not.toHaveAttribute('role');
        expect(screen.queryByRole('group')).not.toBeInTheDocument();
      });

      // Figma's collapsed rail shows the heading cut short ("P…"), not an empty gap.
      it('keeps the heading visible, cut short, and the name when collapsed', () => {
        render(
          <Sidebar collapsed>
            <Sidebar.Group>
              <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
            </Sidebar.Group>
          </Sidebar>,
        );
        expect(screen.getByText('Products')).toHaveClass('truncate');
        expect(screen.getByRole('group', { name: 'Products' })).toBeInTheDocument();
      });

      it('shows the whole title in a tooltip on the right when a collapsed title is hovered', async () => {
        const user = userEvent.setup();
        render(
          <Sidebar collapsed>
            <Sidebar.Group>
              <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
            </Sidebar.Group>
          </Sidebar>,
        );
        await user.hover(screen.getByText('Products'));

        const tooltip = await screen.findByRole('tooltip');
        expect(tooltip).toHaveTextContent('Products');
        expect(tooltip.closest('[data-slot="tooltip-content"]')).toHaveAttribute(
          'data-side',
          'right',
        );
      });

      it('shows no tooltip for a title that is not cut short', async () => {
        const user = userEvent.setup();
        render(
          <Sidebar>
            <Sidebar.Group>
              <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
            </Sidebar.Group>
          </Sidebar>,
        );
        await user.hover(screen.getByText('Products'));

        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
      });

      it('puts the action on the title row and out of the group name', () => {
        render(
          <Sidebar>
            <Sidebar.Group data-testid="group">
              <Sidebar.GroupTitle>Shared</Sidebar.GroupTitle>
              <Sidebar.GroupAction>
                <button type="button">Add a page</button>
              </Sidebar.GroupAction>
              <Sidebar.Item href="#" label="Inbox" />
            </Sidebar.Group>
          </Sidebar>,
        );
        const action = screen.getByRole('button', { name: 'Add a page' });
        expect(action.parentElement).toHaveAttribute('data-slot', 'sidebar-group-action');
        expect(screen.getByRole('group', { name: 'Shared' })).toContainElement(action);
        // The group is a two-column grid; all but the title and the action span both columns.
        expect(screen.getByTestId('group')).toHaveClass(
          'grid',
          'grid-cols-[minmax(0,1fr)_auto]',
          '[&>:not([data-slot=sidebar-group-title],[data-slot=sidebar-group-action])]:col-span-full',
        );
      });

      it('keeps the action mounted and hidden when collapsed', () => {
        render(
          <Sidebar collapsed>
            <Sidebar.Group>
              <Sidebar.GroupTitle>Shared</Sidebar.GroupTitle>
              <Sidebar.GroupAction>
                <button type="button">Add a page</button>
              </Sidebar.GroupAction>
            </Sidebar.Group>
          </Sidebar>,
        );
        expect(screen.getByText('Add a page').parentElement).toHaveClass('invisible', 'w-0');
      });

      it('throws when a title or an action is used outside a group', () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() =>
          render(
            <Sidebar>
              <Sidebar.GroupTitle>Shared</Sidebar.GroupTitle>
            </Sidebar>,
          ),
        ).toThrow('useSidebarGroupContext must be used within a <Sidebar.Group>');
        expect(() =>
          render(
            <Sidebar>
              <Sidebar.GroupAction />
            </Sidebar>,
          ),
        ).toThrow('useSidebarGroupContext must be used within a <Sidebar.Group>');
        error.mockRestore();
      });

      it('forwards ref, className and rest props on the title and the action', () => {
        const title = React.createRef<HTMLDivElement>();
        const action = React.createRef<HTMLDivElement>();
        render(
          <Sidebar>
            <Sidebar.Group>
              <Sidebar.GroupTitle ref={title} className="custom-title" data-testid="title">
                Shared
              </Sidebar.GroupTitle>
              <Sidebar.GroupAction ref={action} className="custom-action" data-testid="action" />
            </Sidebar.Group>
          </Sidebar>,
        );
        expect(title.current).toBe(screen.getByTestId('title'));
        expect(title.current).toHaveClass('custom-title');
        expect(title.current).toHaveAttribute('data-slot', 'sidebar-group-title');
        expect(action.current).toBe(screen.getByTestId('action'));
        expect(action.current).toHaveClass('custom-action');
      });

      // Mounted labels once kept the scrolled list as wide as its longest one, so a collapsed
      // title ran past the rail ("Prod") instead of cutting short ("P…").
      it('keeps the content as wide as the rail, so titles and labels cut short', () => {
        render(
          <Sidebar collapsed>
            <Sidebar.Content>
              <Sidebar.Group>
                <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
                <Sidebar.Item href="#" label="Payments and billing" />
              </Sidebar.Group>
            </Sidebar.Content>
          </Sidebar>,
        );
        const viewport = document.querySelector('[data-slot="scroll-area-viewport"]');
        expect(viewport?.querySelector('.contain-inline-size')).toContainElement(
          screen.getByRole('group', { name: 'Products' }),
        );
      });

      it('holds titled groups inside the content', () => {
        render(
          <Sidebar>
            <Sidebar.Content data-testid="outer">
              <Sidebar.Group>
                <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
                <Sidebar.Item href="#" label="Payments" />
              </Sidebar.Group>
            </Sidebar.Content>
          </Sidebar>,
        );
        expect(screen.getByTestId('outer')).toContainElement(
          screen.getByRole('group', { name: 'Products' }),
        );
      });
    });

    it('scrolls the content in the design system ScrollArea and forwards its props', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(
        <Sidebar>
          <Sidebar.Content ref={ref} className="custom-content" data-testid="content">
            <Sidebar.Item href="#" label="Inbox" />
          </Sidebar.Content>
        </Sidebar>,
      );
      const content = screen.getByTestId('content');
      expect(ref.current).toBe(content);
      expect(content).toHaveAttribute('data-slot', 'sidebar-content');
      expect(content).toHaveClass('custom-content', 'min-h-0', 'flex-1');
      expect(content.querySelector('[data-slot="scroll-area"]')).toContainElement(
        screen.getByRole('link', { name: 'Inbox' }),
      );
    });

    it('should forward ref, className and rest props to the root', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(
        <Sidebar>
          <Sidebar.Group ref={ref} className="custom-class" data-testid="group" aria-label="Main" />
        </Sidebar>,
      );
      const group = screen.getByTestId('group');
      expect(group).toHaveClass('custom-class');
      expect(group).toHaveAttribute('aria-label', 'Main');
      expect(ref.current).toBe(group);
    });

    it('should keep the same item element across a toggle', async () => {
      const user = userEvent.setup();
      render(
        <Sidebar>
          <Sidebar.Group>
            <nav aria-label="Main">
              <Sidebar.Item href="#" label="Dashboard" />
            </nav>
          </Sidebar.Group>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      const item = screen.getByRole('link', { name: 'Dashboard' });

      await user.click(screen.getByRole('button'));

      expect(screen.getByRole('link', { name: 'Dashboard' })).toBe(item);
    });

    it('should apply className to wrapper', () => {
      const { container } = render(
        <Sidebar>
          <Sidebar.Group className="custom-wrapper">
            <div>Content</div>
          </Sidebar.Group>
        </Sidebar>,
      );
      const wrapper = container.querySelector('.custom-wrapper');
      expect(wrapper).toBeInTheDocument();
    });
  });

  describe('Sidebar.Trigger', () => {
    it('should render a button', () => {
      render(
        <Sidebar>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('should have correct aria-label when expanded', () => {
      render(
        <Sidebar collapsed={false}>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Collapse sidebar');
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should have correct aria-label when collapsed', () => {
      render(
        <Sidebar collapsed>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Expand sidebar');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('should toggle sidebar state when clicked', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <Sidebar defaultCollapsed={false}>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      const root = container.firstChild as HTMLElement;
      const trigger = screen.getByRole('button');

      expect(root).toHaveAttribute('data-state', 'expanded');
      await user.click(trigger);
      expect(root).toHaveAttribute('data-state', 'collapsed');
    });

    it('should point aria-controls at the sidebar root', () => {
      const { container } = render(
        <Sidebar>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      const root = container.firstChild as HTMLElement;
      const trigger = screen.getByRole('button', { name: 'Collapse sidebar' });
      expect(root).not.toHaveAttribute('aria-expanded');
      expect(root.id).not.toBe('');
      expect(trigger).toHaveAttribute('aria-controls', root.id);
    });

    it('should keep a caller id on the root and reference it', () => {
      const { container } = render(
        <Sidebar id="app-sidebar">
          <Sidebar.Trigger />
        </Sidebar>,
      );
      expect(container.firstChild).toHaveAttribute('id', 'app-sidebar');
      expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute(
        'aria-controls',
        'app-sidebar',
      );
    });

    it('should call custom onClick handler', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();
      render(
        <Sidebar>
          <Sidebar.Trigger onClick={handleClick} />
        </Sidebar>,
      );
      const trigger = screen.getByRole('button');
      await user.click(trigger);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should work with asChild prop', () => {
      render(
        <Sidebar>
          <Sidebar.Trigger asChild>
            <button>Custom Button</button>
          </Sidebar.Trigger>
        </Sidebar>,
      );
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveTextContent('Custom Button');
      expect(button).toHaveAttribute('aria-label', 'Collapse sidebar');
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Focus', () => {
    it('should keep focus on the trigger when toggled from the keyboard', async () => {
      const user = userEvent.setup();
      render(
        <Sidebar>
          <Sidebar.Header>
            <span>Northwind</span>
            <Sidebar.Trigger />
          </Sidebar.Header>
        </Sidebar>,
      );
      const trigger = screen.getByRole('button', { name: 'Collapse sidebar' });
      trigger.focus();

      await user.keyboard('{Enter}');

      expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBe(trigger);
      expect(trigger).toHaveFocus();
    });
  });

  // Snapshot Tests
  describe('Sidebar Snapshots', () => {
    it('matches snapshot for a navigation item', () => {
      const { container } = render(
        <Sidebar collapsed={false}>
          <Sidebar.Group>
            <Sidebar.Item href="/dashboard" label="Dashboard" active />
          </Sidebar.Group>
        </Sidebar>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('matches snapshot for expanded sidebar', () => {
      const { container } = render(
        <Sidebar collapsed={false}>
          <Sidebar.Group>
            <div>Group 1</div>
          </Sidebar.Group>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('matches snapshot for collapsed sidebar', () => {
      const { container } = render(
        <Sidebar collapsed>
          <Sidebar.Group>
            <div>Workspace</div>
          </Sidebar.Group>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('matches snapshot for sidebar with multiple groups', () => {
      const { container } = render(
        <Sidebar>
          <Sidebar.Group>
            <div>Group 1</div>
          </Sidebar.Group>
          <Sidebar.Group>
            <div>Group 2</div>
          </Sidebar.Group>
          <Sidebar.Group>
            <div>Group 3</div>
          </Sidebar.Group>
          <Sidebar.Trigger />
        </Sidebar>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('matches snapshot for sidebar with className', () => {
      const { container } = render(
        <Sidebar>
          <Sidebar.Group className="custom-wrapper">
            <div>Content</div>
          </Sidebar.Group>
        </Sidebar>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('Sidebar.Item', () => {
    it('should render an anchor with icon and label when expanded', () => {
      render(
        <Sidebar>
          <Sidebar.Group>
            <Sidebar.Item
              href="/dashboard"
              icon={() => <svg data-testid="icon" />}
              label="Dashboard"
              active
            />
          </Sidebar.Group>
        </Sidebar>,
      );
      const link = screen.getByRole('link', { name: 'Dashboard' });
      expect(link).toHaveAttribute('href', '/dashboard');
      expect(link).toHaveAttribute('aria-current', 'page');
      expect(screen.getByTestId('icon')).toBeInTheDocument();
    });

    it('should inject the icon and label into the asChild element', () => {
      // Mimics a router Link: forwards className/props onto the anchor.
      const RouterLink = ({
        to,
        children,
        ...rest
      }: {
        to: string;
        children?: React.ReactNode;
      } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
        <a href={to} data-router-link {...rest}>
          {children}
        </a>
      );
      render(
        <Sidebar>
          <Sidebar.Group>
            <Sidebar.Item asChild icon={() => <svg data-testid="icon" />} label="Balances">
              <RouterLink to="/balances" />
            </Sidebar.Item>
          </Sidebar.Group>
        </Sidebar>,
      );
      const link = screen.getByRole('link', { name: 'Balances' });
      expect(link).toHaveAttribute('data-router-link');
      expect(link).toHaveAttribute('href', '/balances');
      expect(link).toHaveClass('rounded-ws-control-lg');
      expect(screen.getByTestId('icon')).toBeInTheDocument();
    });
  });
});

describe('SidebarProvider', () => {
  const State = () => {
    const { collapsed, setCollapsed, toggle } = useSidebar();
    return (
      <div>
        <output>{collapsed ? 'collapsed' : 'expanded'}</output>
        <button type="button" onClick={() => setCollapsed(true)}>
          Collapse
        </button>
        <button type="button" onClick={toggle}>
          Toggle
        </button>
      </div>
    );
  };

  it('lets a trigger outside the sidebar toggle it and point at it', async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar data-testid="sidebar" />
        <Sidebar.Trigger />
      </SidebarProvider>,
    );
    const sidebar = screen.getByTestId('sidebar');
    const trigger = screen.getByRole('button', { name: 'Collapse sidebar' });
    expect(trigger).toHaveAttribute('aria-controls', sidebar.id);
    expect(trigger).not.toHaveClass('ml-auto');

    await user.click(trigger);

    expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).not.toHaveClass('mx-auto');
  });

  it('points an outside trigger at a sidebar that has its own id', () => {
    render(
      <SidebarProvider>
        <Sidebar id="app-nav" />
        <Sidebar.Trigger />
      </SidebarProvider>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-controls', 'app-nav');
  });

  it('gives useSidebar the state, setCollapsed and toggle', async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar data-testid="sidebar" />
        <State />
      </SidebarProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('expanded');

    await user.click(screen.getByRole('button', { name: 'Collapse' }));
    expect(screen.getByRole('status')).toHaveTextContent('collapsed');
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-state', 'collapsed');

    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByRole('status')).toHaveTextContent('expanded');
  });

  it('starts collapsed with defaultCollapsed', () => {
    render(
      <SidebarProvider defaultCollapsed>
        <Sidebar data-testid="sidebar" />
      </SidebarProvider>,
    );
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-state', 'collapsed');
  });

  it('only calls onCollapsedChange when controlled, and only on a change', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <SidebarProvider collapsed={false} onCollapsedChange={handleChange}>
        <Sidebar data-testid="sidebar" />
        <State />
      </SidebarProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Collapse' }));

    expect(handleChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-state', 'expanded');
  });

  it('leaves the state to the provider: the sidebar ignores its own state props under one', () => {
    render(
      <SidebarProvider>
        <Sidebar collapsed data-testid="sidebar" />
      </SidebarProvider>,
    );
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-state', 'expanded');
  });

  it('works inside a sidebar that has no provider', () => {
    render(
      <Sidebar defaultCollapsed>
        <State />
      </Sidebar>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('collapsed');
  });

  it('throws outside a provider and a sidebar', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<State />)).toThrow('useSidebar must be used within a <SidebarProvider>');
    error.mockRestore();
  });
});

describe('data-slot', () => {
  it('marks each part with data-slot', () => {
    render(
      <Sidebar data-testid="sidebar">
        <Sidebar.Header data-testid="header">
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Group data-testid="section">
          <Sidebar.Item href="#" label="Dashboard" />
        </Sidebar.Group>
      </Sidebar>,
    );
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-slot', 'sidebar');
    expect(screen.getByTestId('header')).toHaveAttribute('data-slot', 'sidebar-header');
    expect(screen.getByTestId('section')).toHaveAttribute('data-slot', 'sidebar-group');
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'data-slot',
      'sidebar-item',
    );
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute(
      'data-slot',
      'sidebar-trigger',
    );
  });
});
