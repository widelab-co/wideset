import { type ComponentType, createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Calendar } from '../components/calendar/Calendar';
import { DatePicker } from '../components/datepicker/DatePicker';
import { DateRangePicker } from '../components/daterangepicker/DateRangePicker';
import { TimePicker } from '../components/timepicker/Timepicker';
import { ToastProvider } from '../components/toast/Toast.context';

/*
  A Next.js prerender with `cacheComponents` (the create-next-app default) fails on a component
  that reads the clock while it renders. A server render runs no effects and no handlers, so any
  read counted here would happen in that prerender too.
*/
const countClockReads = (element: React.ReactElement) => {
  const RealDate = Date;
  let reads = 0;
  class CountingDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) reads += 1;
      super(...(args as []));
    }

    static now() {
      reads += 1;
      return RealDate.now();
    }

    static [Symbol.hasInstance](value: unknown) {
      return value instanceof RealDate;
    }
  }
  vi.stubGlobal('Date', CountingDate);
  try {
    renderToString(element);
  } finally {
    vi.unstubAllGlobals();
  }
  return reads;
};

const exampleComponents = Object.entries(
  import.meta.glob<{ default: ComponentType }>('../components/*/examples/*/*.tsx', { eager: true }),
).map(([path, module]) => [path, module.default] as const);

const TODAY = new Date(2026, 10, 3);

describe('rendering without reading the clock', () => {
  it.each([
    ['ToastProvider', <ToastProvider key="toast">content</ToastProvider>],
    ['DatePicker', <DatePicker key="date" defaultSelected="2026-11-03" />],
    ['DateRangePicker', <DateRangePicker key="range" />],
    ['TimePicker', <TimePicker key="time" format="12h" />],
    ['Calendar', <Calendar key="calendar" mode="single" />],
    ['Calendar with a selected day', <Calendar key="selected" mode="single" selected={TODAY} />],
    ['Calendar with today', <Calendar key="today" mode="single" today={TODAY} />],
    [
      'DateRangePicker with a preset',
      <DateRangePicker key="preset" defaultDatePreset="thisMonth" />,
    ],
    [
      'DateRangePicker with a preset and today',
      <DateRangePicker key="preset-today" defaultDatePreset="thisMonth" today={TODAY} />,
    ],
  ])('%s', (_name, element) => {
    expect(countClockReads(element)).toBe(0);
  });

  it('every example', () => {
    expect(exampleComponents).not.toHaveLength(0);
    const reading = exampleComponents
      .filter(([, Example]) => countClockReads(createElement(Example)) > 0)
      .map(([path]) => path);
    expect(reading).toEqual([]);
  });
});
