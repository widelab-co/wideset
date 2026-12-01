import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
  }
  vi.stubGlobal('Date', CountingDate);
  renderToString(element);
  return reads;
};

describe('rendering without reading the clock', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['ToastProvider', <ToastProvider key="toast">content</ToastProvider>],
    ['DatePicker', <DatePicker key="date" defaultSelected="2026-11-03" />],
    ['DateRangePicker', <DateRangePicker key="range" />],
    ['TimePicker', <TimePicker key="time" format="12h" />],
  ])('%s', (_name, element) => {
    expect(countClockReads(element)).toBe(0);
  });
});
