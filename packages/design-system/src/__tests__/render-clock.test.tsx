import { composeStories } from '@storybook/react-vite';
import { type ComponentType, createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Calendar } from '../components/calendar/Calendar';
import { DatePicker } from '../components/datepicker/DatePicker';
import { DateRangePicker } from '../components/daterangepicker/DateRangePicker';
import { TimePicker } from '../components/timepicker/Timepicker';
import { ToastProvider } from '../components/toast/Toast.context';
import * as startingPoints from '../stories/blocks/StartingPoints.stories';

// Keep: a Next.js prerender with cacheComponents fails on a component that reads the clock.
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

const defaultExports = (modules: Record<string, { default: ComponentType }>) =>
  Object.entries(modules).map(([path, module]) => [path, module.default] as const);

const examples = defaultExports(
  import.meta.glob<{ default: ComponentType }>('../components/*/examples/*/*.tsx', { eager: true }),
);
const blocks = defaultExports(
  import.meta.glob<{ default: ComponentType }>('../blocks/*/index.tsx', { eager: true }),
);
const blockStories = Object.entries<ComponentType>(composeStories(startingPoints));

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

  it.each([
    ['example', examples],
    ['block', blocks],
    ['block story', blockStories],
  ])('every %s', (_name, components) => {
    expect(components).not.toHaveLength(0);
    const reading = components
      .filter(([, Component]) => countClockReads(createElement(Component)) > 0)
      .map(([name]) => name);
    expect(reading).toEqual([]);
  });
});
