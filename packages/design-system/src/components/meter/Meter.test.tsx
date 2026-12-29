import { act, render, screen, within } from '@testing-library/react';
import { Activity, createRef } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Meter } from './Meter';
import type { MeterProps } from './Meter.types';

const LabelledMeter = ({
  label = 'Storage',
  description,
  formatValue,
  ...props
}: MeterProps & {
  label?: string;
  description?: string;
  formatValue?: (value: number, max: number) => string;
}) => (
  <Meter {...props}>
    <Meter.Header>
      <Meter.Label>{label}</Meter.Label>
      <Meter.Value formatValue={formatValue} />
    </Meter.Header>
    <Meter.Track />
    {description && <Meter.Description>{description}</Meter.Description>}
  </Meter>
);

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Meter Snapshots', () => {
  it('matches snapshot for the composed bar', () => {
    const { container } = render(
      <LabelledMeter value={64} description="64 of 100 GB used" status="warning" />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it.each(['neutral', 'success', 'warning', 'error'] as const)(
    'matches snapshot for the %s circle',
    (status) => {
      const { container } = render(
        <Meter type="circle" status={status} value={75} aria-label="API calls" />,
      );
      expect(container.firstChild).toMatchSnapshot();
    },
  );
});

describe('Semantics', () => {
  it('is a meter, not a progressbar', () => {
    render(<LabelledMeter value={40} />);
    expect(screen.getByRole('meter', { name: 'Storage' })).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('exposes the value, min and max', () => {
    render(<LabelledMeter value={24} max={40} label="Seats" />);
    const meter = screen.getByRole('meter', { name: 'Seats' });
    expect(meter).toHaveAttribute('aria-valuenow', '24');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '40');
  });

  it('sets no aria-valuetext within the range', () => {
    render(<LabelledMeter value={40} />);
    expect(screen.getByRole('meter')).not.toHaveAttribute('aria-valuetext');
  });

  it('keeps the meter semantics when a caller passes role or aria-valuenow', () => {
    render(<Meter value={40} aria-label="Storage" role="progressbar" aria-valuenow={3} />);
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter).toHaveAttribute('aria-valuenow', '40');
  });

  it('does not invent a name', () => {
    render(<Meter value={40} />);
    expect(screen.getByRole('meter')).not.toHaveAttribute('aria-label');
  });
});

describe('Accessible name warning', () => {
  it('warns when aria-labelledby points at nothing', () => {
    render(<Meter value={40} aria-labelledby="missing-heading" />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Meter has no accessible name'));
  });

  it('warns when the Label part is empty', () => {
    render(
      <Meter value={40}>
        <Meter.Label />
        <Meter.Track />
      </Meter>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Meter has no accessible name'));
  });

  it('does not warn when a title names the meter', () => {
    render(<Meter value={40} title="Storage used" />);
    expect(screen.getByRole('meter', { name: 'Storage used' })).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns when the meter has no name', () => {
    render(<Meter value={40} />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Meter has no accessible name'));
  });

  it('does not warn again when the meter re-renders', () => {
    const { rerender } = render(<Meter value={40} />);
    warn.mockClear();
    rerender(<Meter value={60} />);
    expect(warn).not.toHaveBeenCalled();
  });

  it('does not warn when a hidden Activity is shown again', () => {
    const Tab = ({ mode }: { mode: 'visible' | 'hidden' }) => (
      <Activity mode={mode}>
        <LabelledMeter value={40} />
      </Activity>
    );
    const { rerender } = render(<Tab mode="visible" />);
    rerender(<Tab mode="hidden" />);
    rerender(<Tab mode="visible" />);
    expect(screen.getByRole('meter', { name: 'Storage' })).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });

  it('does not warn when the meter is in an iframe', () => {
    const iframe = document.body.appendChild(document.createElement('iframe'));
    const body = iframe.contentDocument!.body;
    const root = createRoot(body.appendChild(iframe.contentDocument!.createElement('div')));
    act(() => root.render(<LabelledMeter value={40} />));
    expect(within(body).getByRole('meter')).toHaveAttribute('aria-labelledby');
    expect(warn).not.toHaveBeenCalled();
    act(() => root.unmount());
    iframe.remove();
  });

  it('does not warn when the Label is in the same shadow root', () => {
    const host = document.body.appendChild(document.createElement('div'));
    const container = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(container);
    const root = createRoot(container);
    act(() => root.render(<LabelledMeter value={40} />));
    expect(warn).not.toHaveBeenCalled();
    act(() => root.unmount());
    host.remove();
  });

  it.each([
    ['a Label part', <LabelledMeter key="label" value={40} />],
    ['aria-label', <Meter key="aria-label" value={40} aria-label="Storage" />],
    [
      'a Label part with its own id',
      <Meter key="label-id" value={40}>
        <Meter.Label id="storage-label">Storage</Meter.Label>
        <Meter.Track />
      </Meter>,
    ],
    [
      'aria-labelledby',
      <>
        <h2 id="storage-heading">Storage</h2>
        <Meter value={40} aria-labelledby="storage-heading" />
      </>,
    ],
    [
      'aria-labelledby on an element named by aria-label',
      <>
        <button id="storage-button" type="button" aria-label="Storage" />
        <Meter value={40} aria-labelledby="storage-button" />
      </>,
    ],
    [
      'aria-labelledby on an element named by an image inside it',
      <>
        <span id="storage-logo">
          <img src="storage.png" alt="Storage" />
        </span>
        <Meter value={40} aria-labelledby="storage-logo" />
      </>,
    ],
  ])('does not warn with %s', (_name, element) => {
    render(element);
    expect(screen.getByRole('meter', { name: 'Storage' })).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('Over the range', () => {
  it('fills the bar to 100% at most', () => {
    render(<LabelledMeter value={120} />);
    const fill = screen.getByRole('meter').querySelector('[data-slot="meter-track"] > div');
    expect(fill).toHaveStyle('transform: translateX(-0%)');
  });

  it('clamps aria-valuenow at max', () => {
    render(<LabelledMeter value={120} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');
  });

  it('shows the real percentage in Meter.Value', () => {
    render(<LabelledMeter value={120} />);
    expect(screen.getByText('120%')).toBeInTheDocument();
  });

  it('passes the real value to formatValue', () => {
    const formatValue = vi.fn((value: number, max: number) => `${value} of ${max} GB`);
    render(<LabelledMeter value={120} formatValue={formatValue} />);
    expect(formatValue).toHaveBeenCalledWith(120, 100);
    expect(screen.getByText('120 of 100 GB')).toBeInTheDocument();
  });

  it('announces the real percentage through aria-valuetext', () => {
    render(<LabelledMeter value={120} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '120%');
  });

  it('keeps a caller aria-valuetext', () => {
    render(<LabelledMeter value={120} aria-valuetext="120 of 100 GB" />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '120 of 100 GB');
  });

  it('fills the ring to 100% at most', () => {
    render(<Meter type="circle" value={300} aria-label="API calls" />);
    const arc = screen.getByRole('meter').querySelector('[stroke-dasharray]');
    expect(arc).toHaveAttribute('stroke-dashoffset', '0');
  });
});

describe('Invalid numbers', () => {
  it('clamps a negative value to 0', () => {
    render(<LabelledMeter value={-10} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY])('renders 0 and warns for value %s', (value) => {
    render(<LabelledMeter value={value} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Meter `value` must be'));
  });

  it.each([0, -5, Number.NaN])('falls back to max 100 and warns for max %s', (max) => {
    render(<LabelledMeter value={50} max={max} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuemax', '100');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Meter `max` must be'));
  });
});

describe('Parts', () => {
  it('renders only the track without children', () => {
    render(<Meter value={40} aria-label="Storage" />);
    const meter = screen.getByRole('meter');
    expect(meter.children).toHaveLength(1);
    expect(meter.firstElementChild).toHaveAttribute('data-slot', 'meter-track');
  });

  it('sets data-slot on every part', () => {
    const { container } = render(<LabelledMeter value={40} description="40 of 100 GB used" />);
    const slots = [...container.querySelectorAll('[data-slot^="meter"]')].map((el) =>
      el.getAttribute('data-slot'),
    );
    expect(slots).toEqual([
      'meter',
      'meter-header',
      'meter-label',
      'meter-value',
      'meter-track',
      'meter-description',
    ]);
  });

  it('throws when a part is used outside Meter', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Meter.Value />)).toThrow('useMeterContext must be used within a <Meter>');
  });
});

describe('Label and description ids', () => {
  it('names and describes the meter in the server HTML', () => {
    const markup = renderToString(<LabelledMeter value={40} description="40 of 100 GB used" />);
    const container = document.createElement('div');
    container.innerHTML = markup;
    document.createDocumentFragment().append(container);
    const meter = within(container).getByRole('meter', { name: 'Storage' });
    expect(meter).toHaveAccessibleDescription('40 of 100 GB used');
  });

  it('names and describes parts rendered by a wrapper component in the server HTML', () => {
    const WrappedParts = () => (
      <>
        <Meter.Label>Storage</Meter.Label>
        <Meter.Description>Plan usage</Meter.Description>
      </>
    );
    const markup = renderToString(
      <Meter value={40}>
        <WrappedParts />
      </Meter>,
    );
    const container = document.createElement('div');
    container.innerHTML = markup;
    document.createDocumentFragment().append(container);
    const meter = within(container).getByRole('meter', { name: 'Storage' });
    expect(meter).toHaveAccessibleDescription('Plan usage');
  });

  it('keeps a caller aria-labelledby in the server HTML', () => {
    const markup = renderToString(
      <>
        <h2 id="usage-heading">Monthly usage</h2>
        <LabelledMeter value={40} aria-labelledby="usage-heading" />
      </>,
    );
    const container = document.createElement('div');
    container.innerHTML = markup;
    document.createDocumentFragment().append(container);
    const meter = within(container).getByRole('meter', { name: 'Monthly usage' });
    expect(meter).toHaveAttribute('aria-labelledby', 'usage-heading');
  });

  it('keeps a caller aria-label over the Label in the server HTML', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(
      <LabelledMeter value={40} aria-label="Storage in the Acme workspace" />,
    );
    document.createDocumentFragment().append(container);
    expect(within(container).getByRole('meter')).toHaveAccessibleName(
      'Storage in the Acme workspace',
    );
  });

  it('hydrates the server HTML without a mismatch and drops a missing description', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const meter = <LabelledMeter value={40} />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(meter);
    document.body.append(container);

    const recoverable = vi.fn();
    const root = await act(async () =>
      hydrateRoot(container, meter, { onRecoverableError: recoverable }),
    );

    const hydrated = screen.getByRole('meter', { name: 'Storage' });
    expect(hydrated).not.toHaveAttribute('aria-describedby');
    expect(error).not.toHaveBeenCalled();
    expect(recoverable).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
  });

  it("points at the parts' own ids once mounted", () => {
    render(
      <Meter value={40}>
        <Meter.Label id="storage-label">Storage</Meter.Label>
        <Meter.Description id="storage-description">Plan usage</Meter.Description>
      </Meter>,
    );
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter).toHaveAttribute('aria-labelledby', 'storage-label');
    expect(meter).toHaveAttribute('aria-describedby', 'storage-description');
  });

  it('drops the part relationships after mount when the parts are missing', () => {
    render(
      <Meter value={40} aria-label="Storage">
        <Meter.Track />
      </Meter>,
    );
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter).not.toHaveAttribute('aria-labelledby');
    expect(meter).not.toHaveAttribute('aria-describedby');
  });

  it('clears registered relationships when wrapped parts unmount', () => {
    const WrappedParts = () => (
      <>
        <Meter.Label>Storage</Meter.Label>
        <Meter.Description>Plan usage</Meter.Description>
      </>
    );
    const { rerender } = render(
      <Meter value={40}>
        <WrappedParts />
      </Meter>,
    );
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter).toHaveAccessibleDescription('Plan usage');

    rerender(<Meter value={40} aria-label="Usage" />);
    expect(meter).not.toHaveAttribute('aria-labelledby');
    expect(meter).not.toHaveAttribute('aria-describedby');
  });

  it('names the meter by the Label', () => {
    render(<LabelledMeter value={40} label="Storage" />);
    const label = screen.getByText('Storage');
    expect(screen.getByRole('meter')).toHaveAttribute('aria-labelledby', label.id);
  });

  it('keeps a caller aria-label over the Label', () => {
    render(<LabelledMeter value={40} aria-label="Storage in the Acme workspace" />);
    expect(screen.getByRole('meter')).toHaveAccessibleName('Storage in the Acme workspace');
  });

  it('describes the meter by the Description', () => {
    render(<LabelledMeter value={40} description="40 of 100 GB used" />);
    expect(screen.getByRole('meter')).toHaveAccessibleDescription('40 of 100 GB used');
  });

  it('keeps a caller aria-describedby next to the Description', () => {
    render(
      <>
        <p id="plan-note">Included in your plan</p>
        <LabelledMeter value={40} description="40 of 100 GB used" aria-describedby="plan-note" />
      </>,
    );
    expect(screen.getByRole('meter')).toHaveAccessibleDescription(
      'Included in your plan 40 of 100 GB used',
    );
  });

  it('lists the Description id once when aria-describedby already names it', () => {
    render(
      <Meter value={40} aria-label="Storage" aria-describedby="plan-note">
        <Meter.Track />
        <Meter.Description id="plan-note">Included in your plan</Meter.Description>
      </Meter>,
    );
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter).toHaveAttribute('aria-describedby', 'plan-note');
    expect(meter).toHaveAccessibleDescription('Included in your plan');
  });

  it('is named and described by the parts with text when empty ones come first', () => {
    render(
      <Meter value={92} status="warning">
        <Meter.Label />
        <Meter.Label>API calls</Meter.Label>
        <Meter.Track />
        <Meter.Description />
        <Meter.Description>Calls stop at the limit</Meter.Description>
      </Meter>,
    );
    const meter = screen.getByRole('meter', { name: 'API calls' });
    expect(meter).toHaveAccessibleDescription('Calls stop at the limit');
  });

  it('does not point aria-describedby at an icon-only Description', () => {
    render(
      <Meter value={92} status="warning" aria-label="API calls">
        <Meter.Track />
        <Meter.Description />
      </Meter>,
    );
    expect(screen.getByRole('meter')).not.toHaveAttribute('aria-describedby');
  });
});

describe('Status', () => {
  it.each(['success', 'warning', 'error'] as const)(
    'adds a decorative icon to the description for %s',
    (status) => {
      render(<LabelledMeter status={status} value={92} description="Status text" />);
      const icon = screen.getByText('Status text').querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    },
  );

  it('keeps the neutral description free of icons', () => {
    render(<LabelledMeter value={40} description="40 of 100 GB used" />);
    expect(screen.getByText('40 of 100 GB used').querySelector('svg')).not.toBeInTheDocument();
  });

  it('does not announce an error description as an alert, since a reading is not an event', () => {
    render(<LabelledMeter status="error" value={120} description="Over your plan" />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps the ring for every status instead of an icon', () => {
    render(<Meter type="circle" status="success" value={100} aria-label="Raised" />);
    expect(screen.getByRole('meter').querySelector('[stroke-dasharray]')).toBeInTheDocument();
  });
});

describe('Props', () => {
  it('forwards the ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Meter ref={ref} value={40} aria-label="Storage" />);
    expect(ref.current).toBe(screen.getByRole('meter'));
  });

  it('puts the ref of every part on its own element', () => {
    const slots: Array<string | undefined> = [];
    const collectSlot = (element: HTMLElement | null) => {
      if (element) slots.push(element.dataset.slot);
    };
    render(
      <Meter value={40}>
        <Meter.Header ref={collectSlot}>
          <Meter.Label ref={collectSlot}>Storage</Meter.Label>
          <Meter.Value ref={collectSlot} />
        </Meter.Header>
        <Meter.Track ref={collectSlot} />
        <Meter.Description ref={collectSlot}>40 of 100 GB used</Meter.Description>
      </Meter>,
    );
    expect(new Set(slots)).toEqual(
      new Set(['meter-header', 'meter-label', 'meter-value', 'meter-track', 'meter-description']),
    );
  });

  it('passes rest props to the root', () => {
    render(
      <Meter
        value={40}
        aria-label="Storage"
        className="custom-class"
        data-testid="storage-meter"
        title="Storage used"
      />,
    );
    const meter = screen.getByRole('meter');
    expect(meter).toHaveClass('custom-class');
    expect(meter).toHaveAttribute('data-testid', 'storage-meter');
    expect(meter).toHaveAttribute('title', 'Storage used');
  });

  it('passes rest props to the parts', () => {
    render(
      <Meter value={40}>
        <Meter.Header data-testid="header">
          <Meter.Label className="label-class">Storage</Meter.Label>
          <Meter.Value data-testid="value" />
        </Meter.Header>
        <Meter.Track data-testid="track" />
        <Meter.Description className="description-class">40 of 100 GB used</Meter.Description>
      </Meter>,
    );
    expect(screen.getByTestId('header')).toHaveAttribute('data-slot', 'meter-header');
    expect(screen.getByText('Storage')).toHaveClass('label-class');
    expect(screen.getByTestId('value')).toHaveTextContent('40%');
    expect(screen.getByTestId('track')).toHaveAttribute('data-slot', 'meter-track');
    expect(screen.getByText('40 of 100 GB used')).toHaveClass('description-class');
  });

  it('keeps meter semantics on its root when the parts are in a fragment', () => {
    render(
      <Meter value={40}>
        <>
          <Meter.Label>Storage</Meter.Label>
          <Meter.Track />
        </>
      </Meter>,
    );

    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter.tagName).toBe('DIV');
  });
});
