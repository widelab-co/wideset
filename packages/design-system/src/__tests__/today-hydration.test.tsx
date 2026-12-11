import { fireEvent } from '@testing-library/react';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Calendar } from '../components/calendar/Calendar';
import { DateRangePicker } from '../components/daterangepicker/DateRangePicker';

let root: Root | undefined;
let container: HTMLDivElement | undefined;

const serverRenderThenHydrate = async (element: React.ReactElement) => {
  const html = renderToString(element);
  container = document.createElement('div');
  container.innerHTML = html;
  document.body.append(container);
  const errors: unknown[] = [];
  await act(async () => {
    root = hydrateRoot(container!, element, {
      onRecoverableError: (error) => errors.push(error),
    });
  });
  const serverDom = document.createElement('div');
  serverDom.innerHTML = html;
  return { serverDom, errors };
};

afterEach(() => {
  vi.useRealTimers();
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
});

describe('today after a server render', () => {
  it('Calendar without a month shows a pending grid on the server, today after hydration', async () => {
    const { serverDom, errors } = await serverRenderThenHydrate(<Calendar mode="single" />);

    expect(errors).toEqual([]);
    expect(serverDom.querySelector('[data-slot="calendar"]')).toHaveAttribute('data-pending');
    expect(serverDom.querySelector('[data-today]')).toBeNull();
    expect(container!.querySelector('[data-slot="calendar"]')).not.toHaveAttribute('data-pending');
    expect(container!.querySelector('[data-today]')).not.toBeNull();
  });

  it('Calendar with a selected day renders its month on the server, today after hydration', async () => {
    const { serverDom, errors } = await serverRenderThenHydrate(
      <Calendar mode="single" selected={new Date()} />,
    );

    expect(errors).toEqual([]);
    expect(serverDom.querySelector('[data-slot="calendar"]')).not.toHaveAttribute('data-pending');
    expect(serverDom.querySelector('[data-selected]')).not.toBeNull();
    expect(serverDom.querySelector('[data-today]')).toBeNull();
    expect(container!.querySelector('[data-today]')).not.toBeNull();
  });

  it('Calendar with autoFocus focuses today once it is known', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 15, 12));
    await serverRenderThenHydrate(
      // eslint-disable-next-line jsx-a11y/no-autofocus -- autoFocus is the behaviour under test
      <Calendar mode="single" autoFocus defaultMonth={new Date(2026, 11, 1)} />,
    );

    expect(document.activeElement?.closest('td')).toHaveAttribute('data-today');
  });

  it('DateRangePicker with a preset hydrates with the preset label', async () => {
    const { serverDom, errors } = await serverRenderThenHydrate(
      <DateRangePicker defaultDatePreset="thisMonth" />,
    );

    expect(errors).toEqual([]);
    expect(serverDom.querySelector('input')).toHaveValue('This Month');
    expect(container!.querySelector('input')).toHaveValue('This Month');
  });

  it('DateRangePicker with a preset selects the preset range after hydration', async () => {
    await serverRenderThenHydrate(<DateRangePicker defaultDatePreset="today" />);

    act(() => fireEvent.click(container!.querySelector('button')!));

    expect(document.querySelector('[data-today]')).toHaveAttribute('data-selected');
  });
});
