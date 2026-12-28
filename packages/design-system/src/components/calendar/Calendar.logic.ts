import { isAfter, isBefore, startOfMonth, subMonths } from 'date-fns';
import { TZDate } from 'react-day-picker';

import type { CalendarProps } from './Calendar.types';

export type MonthBounds = {
  earliestFirstMonth?: Date;
  latestFirstMonth?: Date;
};

type NavigationProps = Pick<
  CalendarProps,
  'startMonth' | 'endMonth' | 'fromMonth' | 'toMonth' | 'fromYear' | 'toYear' | 'timeZone'
>;

export const toZone = (date: Date | undefined, timeZone?: string) =>
  date && timeZone ? new TZDate(date, timeZone) : date;

const firstOfMonth = (year: number, month: number, timeZone?: string) =>
  timeZone ? new TZDate(year, month, 1, timeZone) : new Date(year, month, 1);

export const getNavigationRange = ({
  startMonth,
  endMonth,
  fromMonth,
  toMonth,
  fromYear,
  toYear,
  timeZone,
}: NavigationProps) => ({
  startMonth:
    toZone(startMonth ?? fromMonth, timeZone) ??
    (fromYear ? firstOfMonth(fromYear, 0, timeZone) : undefined),
  endMonth:
    toZone(endMonth ?? toMonth, timeZone) ??
    (toYear ? firstOfMonth(toYear, 11, timeZone) : undefined),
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
