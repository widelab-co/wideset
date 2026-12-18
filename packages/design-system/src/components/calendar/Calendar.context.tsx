import { createContext, useContext } from 'react';
import type { DateLib } from 'react-day-picker';

import type { MonthBounds } from './Calendar.logic';
import type { CalendarProps } from './Calendar.types';

export type CalendarContextValue = Pick<
  CalendarProps,
  | 'numberOfMonths'
  | 'startMonth'
  | 'endMonth'
  | 'onMonthSelect'
  | 'onYearSelect'
  | 'yearsPerPage'
  | 'monthCaptionAriaLabels'
  | 'monthGridLabels'
  | 'yearGridLabels'
> & {
  displayMonth: Date;
  bounds: MonthBounds;
  dateLib: DateLib;
  onMonthChange: (month: Date) => void;
  motion: boolean;
  ref: CalendarProps['ref'];
};

export const CalendarContext = createContext<CalendarContextValue | undefined>(undefined);

export const useCalendarContext = () => {
  const context = useContext(CalendarContext);

  if (context === undefined) {
    throw new Error('useCalendarContext must be used within a <Calendar>');
  }

  return context;
};
