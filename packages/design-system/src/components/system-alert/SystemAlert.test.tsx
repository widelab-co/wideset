import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SystemAlert } from './SystemAlert';

describe('SystemAlert', () => {
  it('renders action content and forwards clicks', () => {
    const onClick = vi.fn();

    render(
      <SystemAlert>
        <SystemAlert.Message>Saved</SystemAlert.Message>
        <SystemAlert.Action onClick={onClick}>Undo</SystemAlert.Action>
      </SystemAlert>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('dismisses uncontrolled alerts and calls onDismiss', () => {
    const onDismiss = vi.fn();

    render(
      <SystemAlert onDismiss={onDismiss}>
        <SystemAlert.Message>Dismiss me</SystemAlert.Message>
      </SystemAlert>,
    );

    fireEvent.click(screen.getByLabelText('Dismiss'));

    expect(screen.queryByText('Dismiss me')).not.toBeInTheDocument();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('respects controlled dismissed prop', () => {
    const onDismiss = vi.fn();
    const { rerender } = render(
      <SystemAlert dismissed={false} onDismiss={onDismiss}>
        <SystemAlert.Message>Controlled</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(screen.getByText('Controlled')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Dismiss'));

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Controlled')).toBeTruthy();

    rerender(
      <SystemAlert dismissed onDismiss={onDismiss}>
        <SystemAlert.Message>Controlled</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(screen.queryByText('Controlled')).not.toBeInTheDocument();
  });
});

describe('SystemAlert.Message', () => {
  it('forwards className, rest props and ref', () => {
    const ref = createRef<HTMLSpanElement>();

    render(
      <SystemAlert>
        <SystemAlert.Message ref={ref} className="message-class" id="message-id">
          Saved
        </SystemAlert.Message>
      </SystemAlert>,
    );

    const message = screen.getByText('Saved');
    expect(message).toHaveClass('message-class');
    expect(message).toHaveAttribute('id', 'message-id');
    expect(ref.current).toBe(message);
  });

  it('renders nothing for empty content', () => {
    const { container } = render(
      <SystemAlert>
        <SystemAlert.Message>{[]}</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(container.querySelector('[data-slot=system-alert-message]')).toBeNull();
  });

  it('renders as the message when wrapped in a custom component', () => {
    const UpdateMessage = () => <SystemAlert.Message>A new version is ready</SystemAlert.Message>;

    render(
      <SystemAlert>
        <UpdateMessage />
      </SystemAlert>,
    );

    expect(screen.getByText('A new version is ready')).toHaveAttribute(
      'data-slot',
      'system-alert-message',
    );
  });
});

describe('SystemAlert.Action', () => {
  it('throws when used outside SystemAlert', () => {
    expect(() => render(<SystemAlert.Action>Undo</SystemAlert.Action>)).toThrow(
      'useSystemAlertContext must be used within a SystemAlert',
    );
  });
});

describe('SystemAlert Snapshots', () => {
  it('matches snapshot for a message', () => {
    const { container } = render(
      <SystemAlert>
        <SystemAlert.Message>System message</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot with custom className and HTML attributes', () => {
    const { container } = render(
      <SystemAlert
        className="custom-class"
        data-testid="system-alert"
        aria-describedby="system-alert-description"
        id="system-alert-id"
      >
        <SystemAlert.Message>Styled</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot for each status', () => {
    (['negative', 'notice', 'positive', 'info', 'neutral'] as const).forEach((status) => {
      const { container } = render(
        <SystemAlert status={status} dismissible={status !== 'neutral'}>
          <SystemAlert.Message>{status} message</SystemAlert.Message>
        </SystemAlert>,
      );

      expect(container.firstChild).toMatchSnapshot(`SystemAlert ${status}`);
    });
  });

  it('matches snapshot for each emphasis', () => {
    (['low', 'high'] as const).forEach((emphasis) => {
      const { container } = render(
        <SystemAlert emphasis={emphasis} status="positive">
          <SystemAlert.Message>{emphasis} emphasis</SystemAlert.Message>
        </SystemAlert>,
      );

      expect(container.firstChild).toMatchSnapshot(`SystemAlert ${emphasis}`);
    });
  });

  it('matches snapshot without dismiss button', () => {
    const { container } = render(
      <SystemAlert dismissible={false}>
        <SystemAlert.Message>Persistent</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot without a status icon for neutral alerts', () => {
    const { container } = render(
      <SystemAlert status="neutral" dismissible={false}>
        <SystemAlert.Message>Neutral</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot with action and dismiss button', () => {
    const { container } = render(
      <SystemAlert status="info">
        <SystemAlert.Message>With action</SystemAlert.Message>
        <SystemAlert.Action>Review</SystemAlert.Action>
      </SystemAlert>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });
});

describe('data-slot', () => {
  it('marks each part with data-slot', () => {
    render(
      <SystemAlert status="info">
        <SystemAlert.Message>A new version is ready to install</SystemAlert.Message>
      </SystemAlert>,
    );

    expect(screen.getByRole('status')).toHaveAttribute('data-slot', 'system-alert');
    expect(screen.getByText('A new version is ready to install')).toHaveAttribute(
      'data-slot',
      'system-alert-message',
    );
  });
});
