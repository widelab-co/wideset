import { isAfter, isBefore, startOfMonth, subMonths } from 'date-fns';

import type { CalendarProps } from './Calendar.types';

export type MonthBounds = {
  /** The earliest month the first displayed month can be. */
  first?: Date;
  /** The latest month the first displayed month can be. */
  last?: Date;
};

type NavigationProps = Pick<
  CalendarProps,
  'startMonth' | 'endMonth' | 'fromMonth' | 'toMonth' | 'fromYear' | 'toYear'
>;

/** The navigation range as react-day-picker reads it, its deprecated props included. */
export const getNavigationRange = ({
  startMonth,
  endMonth,
  fromMonth,
  toMonth,
  fromYear,
  toYear,
}: NavigationProps) => ({
  startMonth: startMonth ?? fromMonth ?? (fromYear ? new Date(fromYear, 0, 1) : undefined),
  endMonth: endMonth ?? toMonth ?? (toYear ? new Date(toYear, 11, 1) : undefined),
});

export const getMonthBounds = (
  startMonth: Date | undefined,
  endMonth: Date | undefined,
  numberOfMonths = 1,
): MonthBounds => ({
  first: startMonth && startOfMonth(startMonth),
  last: endMonth && subMonths(startOfMonth(endMonth), numberOfMonths - 1),
});

/** Moves `month` into the bounds the way react-day-picker does: `startMonth` wins a conflict. */
export const clampMonth = (month: Date, { first, last }: MonthBounds): Date => {
  const monthStart = startOfMonth(month);
  if (first && isBefore(monthStart, first)) return first;
  if (last && isAfter(monthStart, last)) return first && isBefore(last, first) ? first : last;
  return month;
};
