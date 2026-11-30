import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Checkbox } from '../checkbox/Checkbox';
import { Tooltip, TooltipTrigger } from '../tooltip/Tooltip';
import { TooltipContent } from '../tooltip/TooltipContent';
import { TooltipLabel } from '../tooltip/TooltipLabel';
import { ActionBar } from './ActionBar';
import { ActionBarActions } from './ActionBarActions';
import { ActionBarItem } from './ActionBarItem';
import { ActionBarLabel } from './ActionBarLabel';

const ComposedBar = ({ isOpen = true }: { isOpen?: boolean }) => (
  <ActionBar isOpen={isOpen} data-testid="bar">
    <ActionBarLabel>3 rows selected</ActionBarLabel>
    <ActionBarActions>
      <ActionBarItem>Clear</ActionBarItem>
      <ActionBarItem>Publish</ActionBarItem>
      <ActionBarItem>Delete</ActionBarItem>
    </ActionBarActions>
  </ActionBar>
);

describe('ActionBar', () => {
  it('renders children', () => {
    render(
      <ActionBar>
        <span>Action</span>
      </ActionBar>,
    );
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('forwards HTML attributes', () => {
    render(<ActionBar data-testid="bar" aria-label="action bar" role="group" />);
    const el = screen.getByTestId('bar');
    expect(el).toHaveAttribute('aria-label', 'action bar');
    expect(el).toHaveAttribute('role', 'group');
  });

  it('forwards ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<ActionBar ref={ref} data-testid="bar" />);
    expect(ref.current).toBe(screen.getByTestId('bar'));
  });

  describe('isOpen', () => {
    it('is accessible when open', () => {
      render(<ActionBar data-testid="bar" isOpen />);
      const bar = screen.getByTestId('bar');
      expect(bar).toHaveAttribute('data-state', 'open');
      expect(bar).not.toHaveAttribute('aria-hidden');
      expect(bar).not.toHaveAttribute('inert');
    });

    it('is hidden when closed', () => {
      render(<ActionBar data-testid="bar" isOpen={false} />);
      const bar = screen.getByTestId('bar');
      expect(bar).toHaveAttribute('data-state', 'closed');
      expect(bar).toHaveAttribute('aria-hidden', 'true');
      expect(bar).toHaveAttribute('inert');
    });

    it('is hidden when isOpen is omitted', () => {
      render(<ActionBar data-testid="bar" />);
      const bar = screen.getByTestId('bar');
      expect(bar).toHaveAttribute('data-state', 'closed');
      expect(bar).toHaveAttribute('aria-hidden', 'true');
      expect(bar).toHaveAttribute('inert');
    });

    it('remains in the DOM when closed', () => {
      render(<ActionBar data-testid="bar" />);
      expect(screen.getByTestId('bar')).toBeInTheDocument();
    });

    it('exposes none of its parts to assistive tech when closed', () => {
      render(<ComposedBar isOpen={false} />);
      expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();
      expect(screen.queryAllByRole('button')).toHaveLength(0);
    });
  });
});

describe('ActionBar Snapshots', () => {
  const positions = ['top', 'bottom'] as const;
  const aligns = ['left', 'center', 'right'] as const;

  it('matches snapshot for the composed bar', () => {
    const { container } = render(<ComposedBar />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot when closed', () => {
    const { container } = render(<ComposedBar isOpen={false} />);
    expect(container.firstChild).toMatchSnapshot();
  });

  describe('position', () => {
    positions.forEach((position) => {
      it(`matches snapshot for position=${position}`, () => {
        const { container } = render(
          <ActionBar isOpen position={position}>
            <ActionBarLabel>2 selected</ActionBarLabel>
          </ActionBar>,
        );
        expect(container.firstChild).toMatchSnapshot();
      });
    });
  });

  describe('align', () => {
    aligns.forEach((align) => {
      it(`matches snapshot for align=${align}`, () => {
        const { container } = render(
          <ActionBar isOpen align={align}>
            <ActionBarLabel>2 selected</ActionBarLabel>
          </ActionBar>,
        );
        expect(container.firstChild).toMatchSnapshot();
      });
    });
  });
});

describe('data-slot', () => {
  it('marks each part with data-slot', () => {
    render(
      <ActionBar isOpen data-testid="bar">
        <ActionBarLabel>3 selected</ActionBarLabel>
        <ActionBarActions>
          <ActionBarItem>Publish</ActionBarItem>
        </ActionBarActions>
      </ActionBar>,
    );
    expect(screen.getByTestId('bar')).toHaveAttribute('data-slot', 'action-bar');
    expect(screen.getByText('3 selected')).toHaveAttribute('data-slot', 'action-bar-label');
    expect(screen.getByRole('toolbar')).toHaveAttribute('data-slot', 'action-bar-actions');
    expect(screen.getByRole('button', { name: 'Publish' })).toHaveAttribute(
      'data-slot',
      'action-bar-item',
    );
  });

  it('lets the caller override each part’s data-slot', () => {
    render(
      <ActionBar isOpen data-testid="bar" data-slot="bar">
        <ActionBarLabel data-slot="label">3 selected</ActionBarLabel>
        <ActionBarActions data-slot="actions">
          <ActionBarItem data-slot="item">Publish</ActionBarItem>
        </ActionBarActions>
      </ActionBar>,
    );
    expect(screen.getByTestId('bar')).toHaveAttribute('data-slot', 'bar');
    expect(screen.getByText('3 selected')).toHaveAttribute('data-slot', 'label');
    expect(screen.getByRole('toolbar')).toHaveAttribute('data-slot', 'actions');
    expect(screen.getByRole('button', { name: 'Publish' })).toHaveAttribute('data-slot', 'item');
  });
});

describe('ActionBar.Label', () => {
  it('is plain text, not a live region', () => {
    render(<ActionBarLabel>3 selected</ActionBarLabel>);
    expect(screen.getByText('3 selected')).not.toHaveAttribute('role');
  });

  it('forwards ref and rest props', () => {
    const ref = createRef<HTMLParagraphElement>();
    render(
      <ActionBarLabel ref={ref} id="count" className="extra" data-testid="label">
        3 selected
      </ActionBarLabel>,
    );
    const label = screen.getByTestId('label');
    expect(ref.current).toBe(label);
    expect(label).toHaveAttribute('id', 'count');
    expect(label).toHaveClass('extra');
  });
});

describe('ActionBar.Actions', () => {
  it('is a toolbar named "Actions" by default', () => {
    render(<ActionBarActions />);
    expect(screen.getByRole('toolbar', { name: 'Actions' })).toBeInTheDocument();
  });

  it('takes its own accessible name', () => {
    render(<ActionBarActions aria-label="Actions for the selected clients" />);
    expect(
      screen.getByRole('toolbar', { name: 'Actions for the selected clients' }),
    ).toBeInTheDocument();
  });

  it('forwards ref and rest props', () => {
    const ref = createRef<HTMLDivElement>();
    render(<ActionBarActions ref={ref} className="extra" data-testid="actions" />);
    const actions = screen.getByTestId('actions');
    expect(ref.current).toBe(actions);
    expect(actions).toHaveClass('extra');
  });

  it('is one Tab stop with arrow keys between its items', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ComposedBar />
        <button type="button">After</button>
      </>,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Publish' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('skips a disabled item', async () => {
    const user = userEvent.setup();
    render(
      <ActionBarActions>
        <ActionBarItem>Clear</ActionBarItem>
        <ActionBarItem disabled>Stop</ActionBarItem>
        <ActionBarItem>Archive</ActionBarItem>
      </ActionBarActions>,
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Archive' })).toHaveFocus();
  });
});

describe('ActionBar.Item', () => {
  it('forwards ref and rest props onto its child with asChild', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <ActionBarActions>
        <ActionBarItem ref={ref} asChild className="extra" aria-describedby="hint">
          <button type="button">Publish</button>
        </ActionBarItem>
      </ActionBarActions>,
    );
    const item = screen.getByRole('button', { name: 'Publish' });
    expect(ref.current).toBe(item);
    expect(item).toHaveClass('extra');
    expect(item).toHaveAttribute('aria-describedby', 'hint');
  });

  it('keeps a Tooltip-wrapped item in the toolbar and shows the tooltip', async () => {
    const user = userEvent.setup();
    render(
      <ActionBarActions>
        <ActionBarItem>Publish</ActionBarItem>
        <Tooltip>
          <TooltipTrigger asChild>
            <ActionBarItem asChild>
              <button type="button" aria-label="Delete">
                ×
              </button>
            </ActionBarItem>
          </TooltipTrigger>
          <TooltipContent>
            <TooltipLabel>Delete the selected rows</TooltipLabel>
          </TooltipContent>
        </Tooltip>
      </ActionBarActions>,
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Delete the selected rows');
  });

  it.each([
    ['indeterminate', true],
    [true, false],
  ] as const)('updates a Select all Checkbox from %s to %s by keyboard', async (checked, next) => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <ActionBarActions>
        <ActionBarItem asChild>
          <Checkbox label="Select all" checked={checked} onCheckedChange={onCheckedChange} />
        </ActionBarItem>
      </ActionBarActions>,
    );

    await user.tab();
    const checkbox = screen.getByRole('checkbox', { name: 'Select all' });
    expect(checkbox).toHaveFocus();
    await user.keyboard(' ');
    expect(onCheckedChange).toHaveBeenCalledWith(next);
  });
});
