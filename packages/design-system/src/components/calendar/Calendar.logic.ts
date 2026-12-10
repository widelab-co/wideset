import { isAfter, isBefore, startOfMonth, subMonths } from 'date-fns';

import type { CalendarProps } from './Calendar.types';

export type MonthBounds = {
  earliestFirstMonth?: Date;
  latestFirstMonth?: Date;
};

type NavigationProps = Pick<
  CalendarProps,
  'startMonth' | 'endMonth' | 'fromMonth' | 'toMonth' | 'fromYear' | 'toYear'
>;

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
  earliestFirstMonth: startMonth && startOfMonth(startMonth),
  latestFirstMonth: endMonth && subMonths(startOfMonth(endMonth), numberOfMonths - 1),
});

export const clampMonth = (
  month: Date,
  { earliestFirstMonth: earliest, latestFirstMonth: latest }: MonthBounds,
): Date => {
  const monthStart = startOfMonth(month);
  if (earliest && isBefore(monthStart, earliest)) return earliest;
  if (latest && isAfter(monthStart, latest)) {
    return earliest && isBefore(latest, earliest) ? earliest : latest;
  }
  return month;
};
