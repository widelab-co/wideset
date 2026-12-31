import { type ComponentType, createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { formatPeriod } from '../blocks/billing/format';
import { formatDay } from '../blocks/customer-detail/format';
import { formatRange } from '../blocks/dashboard/format';
import { dayOf, daysBetween } from '../blocks/home/time-zone';

const loaders = import.meta.glob<{ default: ComponentType }>('../blocks/*/index.tsx');
const TIME_ZONE = process.env.TZ;

const renderIn = async (timeZone: string) => {
  process.env.TZ = timeZone;
  vi.resetModules();
  const rendered = Object.entries(loaders).map(async ([path, load]) => {
    const Block = (await load()).default;
    return [path.split('/').at(-2)!, renderToString(createElement(Block))] as const;
  });
  return new Map(await Promise.all(rendered));
};

afterEach(() => {
  if (TIME_ZONE === undefined) delete process.env.TZ;
  else process.env.TZ = TIME_ZONE;
});

describe('Blocks in any time zone', () => {
  it('render the same HTML on a server and in a browser a day apart', async () => {
    const east = await renderIn('Pacific/Kiritimati');
    expect(new Date('2026-11-10T12:00:00Z').getDate()).toBe(11);
    const west = await renderIn('Pacific/Pago_Pago');
    expect(new Date('2026-11-10T10:00:00Z').getDate()).toBe(9);

    expect(east.size).toBeGreaterThan(0);
    expect([...east].filter(([id, html]) => west.get(id) !== html).map(([id]) => id)).toEqual([]);
  }, 60_000);
});

describe('Dates put together from parts', () => {
  it('names the year once in a range within a year, and twice across two', () => {
    expect(formatPeriod('2026-11-01', '2026-11-30')).toBe('Nov 1 – Nov 30, 2026');
    expect(formatPeriod('2026-12-15', '2027-01-14')).toBe('Dec 15, 2026 – Jan 14, 2027');
  });

  it('shows a range of one day as that day', () => {
    expect(formatRange(400, 400)).not.toContain('–');
  });

  it('writes a British date with a month every browser spells the same', () => {
    expect(formatDay('2026-09-07')).toBe('7 Sep 2026');
  });

  it('counts calendar days, not 24-hour stretches', () => {
    expect(dayOf('2026-11-10')).toBe('2026-11-10');
    expect(dayOf('2026-11-09T23:59Z')).toBe('2026-11-09');
    expect(daysBetween('2026-11-09T23:59Z', new Date('2026-11-10T00:01Z'))).toBe(1);
    expect(daysBetween('2026-11-10T00:01Z', '2026-11-10')).toBe(0);
  });
});
