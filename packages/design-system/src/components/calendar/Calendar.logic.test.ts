import { describe, expect, it } from 'vitest';

import { clampMonth, getMonthBounds } from './Calendar.logic';

describe('clampMonth', () => {
  it('moves a month after endMonth onto startMonth when startMonth is after endMonth', () => {
    const bounds = getMonthBounds(new Date(2025, 2, 1), new Date(2025, 0, 1));

    expect(clampMonth(new Date(2025, 5, 1), bounds)).toEqual(new Date(2025, 2, 1));
  });
});
