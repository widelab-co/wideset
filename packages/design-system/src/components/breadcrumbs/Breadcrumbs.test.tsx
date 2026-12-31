import { RiAlertFill, RiCalendarLine, RiInformationFill } from '@remixicon/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type React from 'react';
import { Fragment } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { DropdownMenu } from '../dropdown/DropdownMenu';
import { Breadcrumbs } from './Breadcrumbs';

describe('Breadcrumbs', () => {
  describe('Rendering', () => {
    it('should render breadcrumbs with items', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByRole('button', { name: 'Page 1' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Page 2' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Page 3' })).toBeInTheDocument();
    });

    it('should render with aria-label on nav', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    });

    it('should render icons inside items', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>
            <RiAlertFill data-testid="warning-icon" />
            <span>Page 1</span>
          </Breadcrumbs.Item>
          <Breadcrumbs.Item>
            <RiInformationFill data-testid="info-icon" />
            <span>Page 2</span>
          </Breadcrumbs.Item>
          <Breadcrumbs.Item>
            <RiCalendarLine data-testid="calendar-icon" />
            <span>Page 3</span>
          </Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByTestId('warning-icon')).toBeInTheDocument();
      expect(screen.getByTestId('info-icon')).toBeInTheDocument();
      expect(screen.getByTestId('calendar-icon')).toBeInTheDocument();
    });

    it('renders text from another component the same as text written directly', () => {
      const Trans = ({ id }: { id: string }) => (id === 'home' ? 'Home' : id);
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item data-testid="written">
            <RiAlertFill />
            Home
          </Breadcrumbs.Item>
          <Breadcrumbs.Item data-testid="translated">
            <RiAlertFill />
            <Trans id="home" />
          </Breadcrumbs.Item>
          <Breadcrumbs.Item>Current</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const written = screen.getByTestId('written');
      const translated = screen.getByTestId('translated');
      expect(translated.outerHTML).toBe(written.outerHTML.replace('"written"', '"translated"'));
    });

    it('should render a link when asChild is used', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item asChild>
            <a href="/">
              <RiAlertFill data-testid="warning-icon" /> <span>Page 1</span>
            </a>
          </Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByRole('link', { name: /Page 1/ })).toHaveAttribute('href', '/');
      expect(screen.getByTestId('warning-icon')).toBeInTheDocument();
    });

    it('should render custom divider content when children are provided', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Divider data-testid="custom-divider">-</Breadcrumbs.Divider>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByTestId('custom-divider')).toBeInTheDocument();
      expect(screen.getByTestId('custom-divider')).toHaveTextContent('-');
    });

    it('should not render BreadcrumbsDivider when neither separator nor children are provided', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Divider data-testid="empty-divider" />
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.queryByTestId('empty-divider')).not.toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('should render children instead of separator icon in BreadcrumbsDivider', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Divider separator="arrow" data-testid="divider">
            |
          </Breadcrumbs.Divider>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const divider = screen.getByTestId('divider');
      expect(divider).toHaveTextContent('|');
      expect(divider.querySelector('svg')).not.toBeInTheDocument();
    });
  });

  describe('Separators', () => {
    it('should render one arrow divider between items when separator is arrow', () => {
      const { container } = render(
        <Breadcrumbs separator="arrow">
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const dividers = container.querySelectorAll('div');
      expect(dividers.length).toEqual(1);
      expect(dividers[0].querySelector('svg')).toBeInTheDocument();
    });

    it('should render slash dividers between items when separator is slash', () => {
      const { container } = render(
        <Breadcrumbs separator="slash">
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const dividers = container.querySelectorAll('div');
      expect(dividers.length).toEqual(2);
      Array.from(dividers).forEach((div) => expect(div).toHaveTextContent('/'));
    });

    it('should not render auto separators when separator is not set', () => {
      const { container } = render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(container.querySelectorAll('div').length).toBe(0);
    });
  });

  describe('Accessibility', () => {
    it('should render items inside an ordered list', () => {
      const { container } = render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const list = container.querySelector('nav > ol');
      expect(list).toBeInTheDocument();
      expect(screen.getByRole('list')).toBe(list);
      expect(screen.getAllByRole('listitem')).toHaveLength(3);
    });

    it('should hide separators from the list semantics', () => {
      render(
        <Breadcrumbs separator="arrow">
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getAllByRole('listitem')).toHaveLength(3);
    });

    it('should set aria-disabled on the last item', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const buttons = screen.getAllByRole('button');
      const lastButton = buttons[buttons.length - 1];
      expect(lastButton).toHaveAttribute('aria-disabled', 'true');
    });

    it('should set aria-current="page" on the last item only', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const buttons = screen.getAllByRole('button');
      expect(buttons[buttons.length - 1]).toHaveAttribute('aria-current', 'page');
      buttons.slice(0, -1).forEach((btn) => expect(btn).not.toHaveAttribute('aria-current'));
    });

    it('should set tabIndex=-1 on the last disabled item', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).toHaveAttribute('tabindex', '0');
      expect(buttons[buttons.length - 1]).toHaveAttribute('tabindex', '-1');
    });

    it('should handle single item as current and disabled', () => {
      const { container } = render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Only page</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      const button = screen.getByRole('button', { name: 'Only page' });
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAttribute('aria-current', 'page');
      expect(button).toHaveAttribute('tabindex', '-1');
      expect(container.querySelectorAll('div').length).toBe(0);
    });

    it('treats crumbs in nested fragments as individual list items', () => {
      render(
        <Breadcrumbs separator="slash">
          <Breadcrumbs.Item>Home</Breadcrumbs.Item>
          <>
            <Breadcrumbs.Item>Account</Breadcrumbs.Item>
            <>
              <Breadcrumbs.Item>Settings</Breadcrumbs.Item>
              <Breadcrumbs.Item>Billing</Breadcrumbs.Item>
            </>
          </>
        </Breadcrumbs>,
      );

      expect(screen.getAllByRole('listitem')).toHaveLength(4);
      expect(screen.getAllByText('/')).toHaveLength(3);
      expect(screen.getByRole('button', { current: 'page' })).toHaveAccessibleName('Billing');
    });

    it.each(['Billing', 42])(
      'renders a trailing raw crumb (%s) as current on the server',
      (crumb) => {
        const html = renderToString(
          <Breadcrumbs separator="slash">
            <>
              <Breadcrumbs.Item>Home</Breadcrumbs.Item>
              {crumb}
            </>
          </Breadcrumbs>,
        );

        expect(html).toContain(`<li aria-current="page">${crumb}</li>`);
      },
    );

    it('preserves focus on a keyed crumb when an earlier fragment grows', () => {
      const trail = (showOverview: boolean) => (
        <Breadcrumbs separator="slash">
          <Fragment key="account">
            <Breadcrumbs.Item key="start">Home</Breadcrumbs.Item>
            {showOverview && <Breadcrumbs.Item key="overview">Overview</Breadcrumbs.Item>}
          </Fragment>
          <Fragment key="settings">
            <Breadcrumbs.Item key="start">Settings</Breadcrumbs.Item>
            <Breadcrumbs.Item key="billing">Billing</Breadcrumbs.Item>
          </Fragment>
        </Breadcrumbs>
      );
      const { rerender } = render(trail(false));
      const settings = screen.getByRole('button', { name: 'Settings' });
      settings.focus();
      expect(settings).toHaveFocus();

      rerender(trail(true));

      expect(screen.getByRole('button', { name: 'Settings' })).toBe(settings);
      expect(settings).toHaveFocus();
    });
  });

  describe('Parts inside your own components', () => {
    const OwnDivider = () => <Breadcrumbs.Divider>/</Breadcrumbs.Divider>;
    const OwnCurrent = () => <Breadcrumbs.Item>Current</Breadcrumbs.Item>;
    const Link = ({ children, ...props }: React.ComponentProps<'a'>) => (
      <a {...props}>{children}</a>
    );

    it('should not count a wrapped divider as a list item', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Home</Breadcrumbs.Item>
          <OwnDivider />
          <Breadcrumbs.Item>Settings</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('should mark a wrapped last item as the current page', () => {
      render(
        <Breadcrumbs separator="slash">
          <Breadcrumbs.Item>Home</Breadcrumbs.Item>
          <OwnCurrent />
        </Breadcrumbs>,
      );

      const current = screen.getByRole('button', { current: 'page' });
      expect(current).toHaveAccessibleName('Current');
      expect(current).toHaveAttribute('tabindex', '-1');
    });

    it('should keep a last item that opens a menu usable', () => {
      render(
        <Breadcrumbs separator="slash">
          <Breadcrumbs.Item>Home</Breadcrumbs.Item>
          <DropdownMenu>
            <DropdownMenu.Trigger asChild>
              <Breadcrumbs.Item>Project</Breadcrumbs.Item>
            </DropdownMenu.Trigger>
          </DropdownMenu>
        </Breadcrumbs>,
      );

      const current = screen.getByRole('button', { current: 'page' });
      expect(current).toHaveAccessibleName('Project');
      expect(current).toHaveAttribute('tabindex', '0');
      expect(current).toHaveAttribute('aria-disabled', 'false');
    });

    it('should keep the current page active with aria-disabled={false}', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item aria-disabled={false}>Current</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByRole('button', { current: 'page' })).toHaveAttribute('tabindex', '0');
    });

    it('should open a menu whose trigger is inside an item with aria-disabled={false}', async () => {
      const user = userEvent.setup();
      render(
        <Breadcrumbs>
          <DropdownMenu>
            <Breadcrumbs.Item asChild aria-disabled={false}>
              <DropdownMenu.Trigger>Project</DropdownMenu.Trigger>
            </Breadcrumbs.Item>
            <DropdownMenu.Content>
              <DropdownMenu.Item>Other project</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu>
        </Breadcrumbs>,
      );
      await user.click(screen.getByRole('button', { name: 'Project' }));

      expect(screen.getByRole('menuitem', { name: 'Other project' })).toBeInTheDocument();
    });

    it.each([{ 'aria-haspopup': 'false' }, { 'aria-disabled': 'true' }] as const)(
      'should keep the current page out of the tab order with %o',
      (props) => {
        render(
          <Breadcrumbs>
            <Breadcrumbs.Item {...props}>Current</Breadcrumbs.Item>
          </Breadcrumbs>,
        );

        const current = screen.getByRole('button', { current: 'page' });
        expect(current).toHaveAttribute('tabindex', '-1');
        expect(current).toHaveClass('wds-disabled');
      },
    );

    it('should leave the list item and current page to a component that is not a part', () => {
      render(
        <Breadcrumbs>
          <Link href="/projects">Projects</Link>
        </Breadcrumbs>,
      );

      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
      expect(screen.getByRole('link')).not.toHaveAttribute('aria-current');
    });

    it('should give a component inside Breadcrumbs.Item asChild both', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item asChild>
            <Link href="/projects">Projects</Link>
          </Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getAllByRole('listitem')).toHaveLength(1);
      expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page');
    });

    it('should give plain tags a list item and keep an own one', () => {
      const { container } = render(
        <Breadcrumbs>
          <a href="/">Home</a>
          <li>Settings</li>
        </Breadcrumbs>,
      );

      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      expect(container.querySelector('li li')).toBeNull();
      expect(screen.getByText('Settings')).toHaveAttribute('aria-current', 'page');
    });
  });

  describe('Props forwarding', () => {
    it('should forward className to the nav element', () => {
      render(
        <Breadcrumbs className="custom-class">
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveClass('custom-class');
    });

    it('should forward data attributes to the nav element', () => {
      render(
        <Breadcrumbs data-testid="breadcrumbs-root">
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByTestId('breadcrumbs-root')).toBeInTheDocument();
    });

    it('should render BreadcrumbsItem with type="button"', () => {
      render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      screen.getAllByRole('button').forEach((btn) => expect(btn).toHaveAttribute('type', 'button'));
    });
  });

  describe('Snapshots', () => {
    it('should match snapshot for breadcrumbs with slash separator', () => {
      const { container } = render(
        <Breadcrumbs separator="slash">
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for composable breadcrumbs', () => {
      const { container } = render(
        <Breadcrumbs>
          <Breadcrumbs.Item>Page 1</Breadcrumbs.Item>
          <Breadcrumbs.Divider>/</Breadcrumbs.Divider>
          <Breadcrumbs.Item>Page 2</Breadcrumbs.Item>
          <Breadcrumbs.Divider>/</Breadcrumbs.Divider>
          <Breadcrumbs.Item>Page 3</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('data-slot', () => {
    it('marks each part with data-slot', () => {
      const { container } = render(
        <Breadcrumbs separator="arrow">
          <Breadcrumbs.Item>Projects</Breadcrumbs.Item>
          <Breadcrumbs.Item>Wideset</Breadcrumbs.Item>
        </Breadcrumbs>,
      );

      expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveAttribute(
        'data-slot',
        'breadcrumbs',
      );
      const slots = [...container.querySelectorAll('[data-slot]')].map((el) =>
        el.getAttribute('data-slot'),
      );
      expect(slots).toEqual([
        'breadcrumbs',
        'breadcrumbs-item',
        'breadcrumbs-divider',
        'breadcrumbs-item',
      ]);
    });
  });
});
