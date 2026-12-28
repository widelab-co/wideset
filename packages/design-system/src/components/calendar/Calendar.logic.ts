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

export const getMonthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();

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
): MonthBounds => {
  const earliest = startMonth && startOfMonth(startMonth);
  const latest = endMonth && subMonths(startOfMonth(endMonth), numberOfMonths - 1);
  const isShorterThanView = earliest && latest && isBefore(latest, earliest);

  return {
    earliestFirstMonth: earliest,
    latestFirstMonth: isShorterThanView ? earliest : latest,
  };
};

export const clampMonth = (
  month: Date,
  { earliestFirstMonth: earliest, latestFirstMonth: latest }: MonthBounds,
): Date => {
  const monthStart = startOfMonth(month);
  if (earliest && isBefore(monthStart, earliest)) return earliest;
  if (latest && isAfter(monthStart, latest)) return latest;
  return month;
};
