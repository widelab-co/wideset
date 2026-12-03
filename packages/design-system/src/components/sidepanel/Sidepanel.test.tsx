import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { Button } from '../button/Button';
import { Modal } from '../modal/Modal';
import { Sidepanel } from './Sidepanel';
import type { SidepanelCloseProps } from './Sidepanel.types';

describe('Sidepanel', () => {
  describe('Rendering', () => {
    it('renders the trigger', () => {
      render(
        <Sidepanel>
          <Sidepanel.Trigger>Open Sidepanel</Sidepanel.Trigger>
          <Sidepanel.Panel>
            <Sidepanel.Header>
              <Sidepanel.Title>Test Sidepanel</Sidepanel.Title>
            </Sidepanel.Header>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      expect(screen.getByRole('button', { name: 'Open Sidepanel' })).toBeInTheDocument();
    });

    it('does not render panel content before opening', () => {
      render(
        <Sidepanel>
          <Sidepanel.Trigger>Open Sidepanel</Sidepanel.Trigger>
          <Sidepanel.Panel>
            <Sidepanel.Header>
              <Sidepanel.Title>Test Sidepanel</Sidepanel.Title>
            </Sidepanel.Header>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders panel content when defaultOpen', async () => {
      render(
        <Sidepanel defaultOpen>
          <Sidepanel.Panel>
            <Sidepanel.Header>
              <Sidepanel.Title>Sidepanel Title</Sidepanel.Title>
            </Sidepanel.Header>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
    });

    it('applies custom className to the panel', async () => {
      render(
        <Sidepanel defaultOpen>
          <Sidepanel.Trigger>Open</Sidepanel.Trigger>
          <Sidepanel.Panel className="custom-panel">
            <Sidepanel.Title>Sidepanel</Sidepanel.Title>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      await waitFor(() => {
        expect(document.querySelector('.custom-panel')).toBeInTheDocument();
      });
    });

    it('renders the panel and scrim in the supplied portal container', async () => {
      const { container: portalHost } = render(<div />);

      render(
        <Sidepanel defaultOpen>
          <Sidepanel.Panel portalContainer={portalHost} aria-describedby={undefined}>
            <Sidepanel.Title>Order details</Sidepanel.Title>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      expect(portalHost).toContainElement(
        await screen.findByRole('dialog', { name: 'Order details' }),
      );
      expect(portalHost.querySelector('[data-slot="sidepanel-overlay"]')).toBeInTheDocument();
    });
  });

  describe('Interaction', () => {
    it('opens panel when trigger is clicked', async () => {
      const user = userEvent.setup();

      render(
        <Sidepanel>
          <Sidepanel.Trigger>Open Sidepanel</Sidepanel.Trigger>
          <Sidepanel.Panel>
            <Sidepanel.Header>
              <Sidepanel.Title>Sidepanel Title</Sidepanel.Title>
            </Sidepanel.Header>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Open Sidepanel' }));

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
    });

    it('closes panel when close button is clicked', async () => {
      const user = userEvent.setup();

      render(
        <Sidepanel defaultOpen>
          <Sidepanel.Trigger>Open</Sidepanel.Trigger>
          <Sidepanel.Panel>
            <Sidepanel.Header>
              <Sidepanel.Title>Sidepanel Title</Sidepanel.Title>
            </Sidepanel.Header>
            <Sidepanel.Footer>
              <Sidepanel.Close asChild>
                <Button aria-label="Close sidepanel" />
              </Sidepanel.Close>
            </Sidepanel.Footer>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      await user.click(screen.getByRole('button', { name: 'Close sidepanel' }));

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('layers a sidepanel surface and scrim above the modal that opens it', async () => {
      const user = userEvent.setup();
      const layer = 'z-[calc(var(--ws-z-index-modal)+1)]';

      render(
        <Modal defaultOpen>
          <Modal.Content aria-describedby={undefined}>
            <Modal.Title>Edit order</Modal.Title>
            <Sidepanel>
              <Sidepanel.Trigger>Open history</Sidepanel.Trigger>
              <Sidepanel.Panel aria-describedby={undefined}>
                <Sidepanel.Title>Order history</Sidepanel.Title>
              </Sidepanel.Panel>
            </Sidepanel>
          </Modal.Content>
        </Modal>,
      );

      await user.click(screen.getByRole('button', { name: 'Open history' }));

      const panel = screen.getByRole('dialog', { name: 'Order history' });
      const scrim = document.querySelector('[data-slot="sidepanel-overlay"]');
      expect(panel).toHaveClass(layer);
      expect(panel).not.toHaveClass('z-ws-drawer');
      expect(scrim).toHaveClass(layer);
      expect(scrim).not.toHaveClass('z-ws-drawer');
    });

    it('keeps the drawer layer when a sidepanel opens a modal', async () => {
      const user = userEvent.setup();

      render(
        <Sidepanel defaultOpen>
          <Sidepanel.Panel aria-describedby={undefined}>
            <Sidepanel.Title>Order details</Sidepanel.Title>
            <Modal>
              <Modal.Trigger>Confirm shipment</Modal.Trigger>
              <Modal.Content aria-describedby={undefined}>
                <Modal.Title>Confirm shipment</Modal.Title>
              </Modal.Content>
            </Modal>
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      await user.click(screen.getByRole('button', { name: 'Confirm shipment' }));

      expect(screen.getByRole('dialog', { name: 'Confirm shipment' })).toHaveClass('z-ws-modal');
      expect(document.querySelector('[data-slot="sidepanel-panel"]')).toHaveClass('z-ws-drawer');
      expect(document.querySelector('[data-slot="sidepanel-overlay"]')).toHaveClass('z-ws-drawer');
    });

    it('dismisses the panel with the default close icon button', async () => {
      const user = userEvent.setup();

      render(
        <Sidepanel defaultOpen>
          <Sidepanel.Panel aria-describedby={undefined}>
            <Sidepanel.Title>Order details</Sidepanel.Title>
            <Sidepanel.Close aria-label={undefined} />
          </Sidepanel.Panel>
        </Sidepanel>,
      );

      const close = screen.getByRole('button', { name: 'Close sidepanel' });
      expect(close.querySelector('svg')).toBeInTheDocument();
      await user.click(close);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('requires asChild and a single element for custom close controls', () => {
      expectTypeOf<{ children: string }>().not.toMatchTypeOf<SidepanelCloseProps>();
      expectTypeOf<{ asChild: true; children: string }>().not.toMatchTypeOf<SidepanelCloseProps>();
      expectTypeOf<{ asChild: true }>().not.toMatchTypeOf<SidepanelCloseProps>();
    });
  });
});

describe('Sidepanel Snapshots', () => {
  it('matches snapshot for default sidepanel', () => {
    const { baseElement } = render(
      <Sidepanel defaultOpen>
        <Sidepanel.Panel>
          <Sidepanel.Header>
            <Sidepanel.Title>Snapshot Title</Sidepanel.Title>
            <Sidepanel.Description>Snapshot Description</Sidepanel.Description>
          </Sidepanel.Header>
          <Sidepanel.Content>Snapshot Content</Sidepanel.Content>
          <Sidepanel.Footer>
            <Button preset="filled">Save</Button>
            <Sidepanel.Close asChild>
              <Button variant="secondary" preset="border">
                Cancel
              </Button>
            </Sidepanel.Close>
          </Sidepanel.Footer>
        </Sidepanel.Panel>
      </Sidepanel>,
    );

    expect(baseElement).toMatchSnapshot();
  });

  it('matches snapshot for left sidepanel', () => {
    const { baseElement } = render(
      <Sidepanel defaultOpen>
        <Sidepanel.Panel side="left" size="sm">
          <Sidepanel.Header>
            <Sidepanel.Title>Left Panel</Sidepanel.Title>
          </Sidepanel.Header>
          <Sidepanel.Content>Content</Sidepanel.Content>
        </Sidepanel.Panel>
      </Sidepanel>,
    );

    expect(baseElement).toMatchSnapshot();
  });
});

describe('data-slot', () => {
  it('marks each part with data-slot', async () => {
    render(
      <Sidepanel defaultOpen>
        <Sidepanel.Trigger>Open</Sidepanel.Trigger>
        <Sidepanel.Panel>
          <Sidepanel.Header>
            <div>
              <Sidepanel.Title>Title</Sidepanel.Title>
              <Sidepanel.Description>Description</Sidepanel.Description>
            </div>
            <Sidepanel.Actions>
              <Sidepanel.Close aria-label="Close order details" />
            </Sidepanel.Actions>
          </Sidepanel.Header>
          <Sidepanel.Content>Content</Sidepanel.Content>
          <Sidepanel.Footer>Footer</Sidepanel.Footer>
        </Sidepanel.Panel>
      </Sidepanel>,
    );
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
    expect(screen.getByText('Open')).toHaveAttribute('data-slot', 'sidepanel-trigger');
    expect(slot('sidepanel-overlay')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveAttribute('data-slot', 'sidepanel-panel');
    expect(slot('sidepanel-header')).toContainElement(slot('sidepanel-actions'));
    const close = screen.getByRole('button', { name: 'Close order details' });
    expect(slot('sidepanel-actions')).toContainElement(close);
    expect(close).toHaveAttribute('data-slot', 'sidepanel-close');
    expect(slot('sidepanel-header')).toContainElement(screen.getByText('Title'));
    expect(screen.getByText('Title')).toHaveAttribute('data-slot', 'sidepanel-title');
    expect(screen.getByText('Description')).toHaveAttribute('data-slot', 'sidepanel-description');
    expect(screen.getByText('Content')).toHaveAttribute('data-slot', 'sidepanel-content');
    expect(screen.getByText('Footer')).toHaveAttribute('data-slot', 'sidepanel-footer');
  });
});
