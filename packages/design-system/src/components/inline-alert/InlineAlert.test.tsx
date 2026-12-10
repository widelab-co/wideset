import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { InlineAlert } from './InlineAlert';

describe('InlineAlert', () => {
  it('renders title and message via subcomponents', () => {
    render(
      <InlineAlert>
        <InlineAlert.Title>Hello title</InlineAlert.Title>
        <InlineAlert.Message>Hello message</InlineAlert.Message>
      </InlineAlert>,
    );
    expect(screen.getByText('Hello title')).toBeInTheDocument();
    expect(screen.getByText('Hello message')).toBeInTheDocument();
  });

  it('renders a part wrapped in a custom component as that part', () => {
    const BillingTitle = () => <InlineAlert.Title>New billing cycle</InlineAlert.Title>;

    render(
      <InlineAlert>
        <BillingTitle />
      </InlineAlert>,
    );

    expect(screen.getByText('New billing cycle')).toHaveAttribute(
      'data-slot',
      'inline-alert-title',
    );
  });

  it('renders nothing for an empty part', () => {
    const { container } = render(
      <InlineAlert>
        <InlineAlert.Title>{undefined}</InlineAlert.Title>
        <InlineAlert.Message>{''}</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(container.querySelector('[data-slot=inline-alert-title]')).toBeNull();
    expect(container.querySelector('[data-slot=inline-alert-message]')).toBeNull();
  });

  it('renders nothing for a part with an empty list or a boolean', () => {
    const { container } = render(
      <InlineAlert>
        <InlineAlert.Title>{[]}</InlineAlert.Title>
        <InlineAlert.Message>{true}</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(container.querySelector('[data-slot=inline-alert-title]')).toBeNull();
    expect(container.querySelector('[data-slot=inline-alert-message]')).toBeNull();
  });

  it('keeps 0 as content', () => {
    render(
      <InlineAlert>
        <InlineAlert.Message>{0}</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(screen.getByText('0')).toHaveAttribute('data-slot', 'inline-alert-message');
  });

  it('forwards HTML attributes', () => {
    render(
      <InlineAlert
        data-testid="test-inline-alert"
        aria-describedby="alert-description"
        id="alert-id"
      >
        <InlineAlert.Message>Content</InlineAlert.Message>
      </InlineAlert>,
    );

    const alert = screen.getByTestId('test-inline-alert');
    expect(alert).toHaveAttribute('aria-describedby', 'alert-description');
    expect(alert).toHaveAttribute('id', 'alert-id');
  });

  it('applies custom className', () => {
    const { container } = render(
      <InlineAlert className="my-extra-class">
        <InlineAlert.Message>Content</InlineAlert.Message>
      </InlineAlert>,
    );
    expect(container.firstChild).toHaveClass('my-extra-class');
  });

  it('sets role based on status', () => {
    const { rerender } = render(
      <InlineAlert status="error">
        <InlineAlert.Message>Error</InlineAlert.Message>
      </InlineAlert>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();

    rerender(
      <InlineAlert status="success">
        <InlineAlert.Message>Success</InlineAlert.Message>
      </InlineAlert>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();

    rerender(
      <InlineAlert status="warning">
        <InlineAlert.Message>Warning</InlineAlert.Message>
      </InlineAlert>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();

    rerender(
      <InlineAlert status="info">
        <InlineAlert.Message>Info</InlineAlert.Message>
      </InlineAlert>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders composed title, message, and action', () => {
    render(
      <InlineAlert>
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.Message>Message</InlineAlert.Message>
        <InlineAlert.Action>Retry</InlineAlert.Action>
      </InlineAlert>,
    );

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Message')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('renders dismiss button, removes the alert, and calls onDismiss', () => {
    const onDismiss = vi.fn();

    render(
      <InlineAlert onDismiss={onDismiss}>
        <InlineAlert.Message>Dismiss me</InlineAlert.Message>
      </InlineAlert>,
    );

    fireEvent.click(screen.getByLabelText('Dismiss'));

    expect(screen.queryByText('Dismiss me')).not.toBeInTheDocument();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('does not render dismiss button when persistent is true', () => {
    render(
      <InlineAlert persistent onDismiss={vi.fn()}>
        <InlineAlert.Message>Persistent message</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(screen.queryByLabelText('Dismiss')).not.toBeInTheDocument();
  });

  it('shows again after dismissal when mounted with a new key', () => {
    const { rerender } = render(
      <InlineAlert key="msg-1" onDismiss={vi.fn()}>
        <InlineAlert.Message>First message</InlineAlert.Message>
      </InlineAlert>,
    );

    fireEvent.click(screen.getByLabelText('Dismiss'));
    expect(screen.queryByText('First message')).not.toBeInTheDocument();

    rerender(
      <InlineAlert key="msg-2" onDismiss={vi.fn()}>
        <InlineAlert.Message>Second message</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(screen.getByText('Second message')).toBeInTheDocument();
  });

  it('respects controlled dismissed prop', () => {
    const onDismiss = vi.fn();
    const { rerender } = render(
      <InlineAlert dismissed={false} onDismiss={onDismiss}>
        <InlineAlert.Message>Controlled message</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(screen.getByText('Controlled message')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Dismiss'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Controlled message')).toBeInTheDocument();

    rerender(
      <InlineAlert dismissed onDismiss={onDismiss}>
        <InlineAlert.Message>Controlled message</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(screen.queryByText('Controlled message')).not.toBeInTheDocument();
  });
});

describe('InlineAlert.Title and InlineAlert.Message', () => {
  it('forward className and rest props', () => {
    render(
      <InlineAlert>
        <InlineAlert.Title className="title-class" id="title-id">
          Title
        </InlineAlert.Title>
        <InlineAlert.Message className="message-class" data-testid="message">
          Message
        </InlineAlert.Message>
      </InlineAlert>,
    );

    expect(screen.getByText('Title')).toHaveClass('title-class');
    expect(screen.getByText('Title')).toHaveAttribute('id', 'title-id');
    expect(screen.getByTestId('message')).toHaveClass('message-class');
  });

  it('forward their ref to the rendered element', () => {
    const titleRef = createRef<HTMLSpanElement>();
    const messageRef = createRef<HTMLSpanElement>();

    render(
      <InlineAlert>
        <InlineAlert.Title ref={titleRef}>Title</InlineAlert.Title>
        <InlineAlert.Message ref={messageRef}>Message</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(titleRef.current).toBe(screen.getByText('Title'));
    expect(messageRef.current).toBe(screen.getByText('Message'));
  });
});

describe('InlineAlert.Action', () => {
  it('renders an action button and forwards props', () => {
    const onClick = vi.fn();

    render(
      <InlineAlert>
        <InlineAlert.Message>Saved</InlineAlert.Message>
        <InlineAlert.Action onClick={onClick}>Undo</InlineAlert.Action>
      </InlineAlert>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('InlineAlert Snapshots', () => {
  it('matches snapshot for each variant', () => {
    (['error', 'warning', 'success', 'info'] as const).forEach((status) => {
      const { container } = render(
        <InlineAlert status={status}>
          <InlineAlert.Message>{status} message</InlineAlert.Message>
        </InlineAlert>,
      );

      expect(container.firstChild).toMatchSnapshot(`InlineAlert ${status}`);
    });
  });

  it('matches snapshot for vertical alert with title and action', () => {
    const { container } = render(
      <InlineAlert status="warning" orientation="vertical" className="extra">
        <InlineAlert.Title>Title</InlineAlert.Title>
        <InlineAlert.Message>Vertical content</InlineAlert.Message>
        <InlineAlert.Action>Retry</InlineAlert.Action>
      </InlineAlert>,
    );

    expect(container.firstChild).toMatchSnapshot('InlineAlert vertical full');
  });
});

describe('data-slot', () => {
  it('marks each part with data-slot', () => {
    render(
      <InlineAlert status="info">
        <InlineAlert.Title>New billing cycle</InlineAlert.Title>
        <InlineAlert.Message>Invoices are now issued on the 1st.</InlineAlert.Message>
      </InlineAlert>,
    );

    expect(screen.getByRole('status')).toHaveAttribute('data-slot', 'inline-alert');
    expect(screen.getByText('New billing cycle')).toHaveAttribute(
      'data-slot',
      'inline-alert-title',
    );
    expect(screen.getByText('Invoices are now issued on the 1st.')).toHaveAttribute(
      'data-slot',
      'inline-alert-message',
    );
  });
});
