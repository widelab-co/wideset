import { startOfMonth, subMonths } from 'date-fns';
import * as React from 'react';
import { DayPicker } from 'react-day-picker';
import { DATE_PARSE_REFERENCE } from 'src/consts';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { useToday } from './Calendar.hooks';
import type { CalendarProps } from './Calendar.types';
import {
  calendarClassNames,
  calendarMotionVariants,
  calendarRootClassName,
} from './Calendar.variants';
import { CalendarFooter } from './CalendarFooter';
import { CalendarMonthCaption } from './CalendarMonthCaption';

const getInitialMonth = (props: CalendarProps, defaultMonth?: Date): Date | undefined => {
  if (defaultMonth) return startOfMonth(defaultMonth);

  if (props.mode === 'range' && props.selected?.from instanceof Date) {
    return startOfMonth(props.selected.from);
  }

  if (props.mode === 'single' && props.selected instanceof Date) {
    return startOfMonth(props.selected);
  }

  if (props.mode === 'multiple' && props.selected?.length) {
    return startOfMonth(new Date(Math.min(...props.selected.map((date) => date.getTime()))));
  }

  return props.today && startOfMonth(props.today);
};

const todayOutsideView = (month: Date) => subMonths(month, 2);

const Calendar = ({
  className,
  classNames,
  showOutsideDays = false,
  components,
  footer,
  yearsPerPage = 16,
  onMonthSelect,
  onYearSelect,
  month: controlledMonth,
  defaultMonth,
  onMonthChange,
  monthCaptionAriaLabels,
  monthGridLabels,
  yearGridLabels,
  defaultMotion,
  ...props
}: CalendarProps) => {
  const motion = useDefaultMotion(defaultMotion);
  const isControlled = controlledMonth !== undefined;
  const today = useToday(props.today, props.timeZone);
  const [internalMonth, setInternalMonth] = React.useState<Date | undefined>(
    () => controlledMonth ?? getInitialMonth(props, defaultMonth),
  );

  const todayMonth = today && startOfMonth(today);
  if (!isControlled && internalMonth === undefined && todayMonth) {
    setInternalMonth(todayMonth);
  }

  const knownMonth = controlledMonth ?? internalMonth ?? todayMonth;
  const isPending = knownMonth === undefined;
  const currentMonth = knownMonth ?? DATE_PARSE_REFERENCE;

  const handleMonthChange = React.useCallback(
    (nextMonth: Date) => {
      if (!isControlled) {
        setInternalMonth(nextMonth);
      }
      onMonthChange?.(nextMonth);
    },
    [isControlled, onMonthChange],
  );

  return (
    <DayPicker
      key={props.autoFocus && !today ? 'awaiting-today' : 'today'}
      month={currentMonth}
      onMonthChange={handleMonthChange}
      showOutsideDays={showOutsideDays}
      hideNavigation
      className={cn(calendarRootClassName, className)}
      classNames={Object.fromEntries(
        Object.entries(calendarClassNames).map(([key, value]) => [
          key,
          cn(
            value,
            key === 'day_button' && calendarMotionVariants({ enabled: motion }),
            classNames?.[key as keyof typeof classNames],
          ),
        ]),
      )}
      components={{
        MonthCaption: ({ calendarMonth }) => (
          <CalendarMonthCaption
            calendarMonth={calendarMonth}
            displayMonth={currentMonth}
            numberOfMonths={props.numberOfMonths}
            onMonthChange={handleMonthChange}
            onMonthSelect={onMonthSelect}
            onYearSelect={onYearSelect}
            yearsPerPage={yearsPerPage}
            ariaLabels={monthCaptionAriaLabels}
            monthGridLabels={monthGridLabels}
            yearGridLabels={yearGridLabels}
            defaultMotion={motion}
          />
        ),
        ...components,
      }}
      footer={footer && <CalendarFooter footer={footer} />}
      data-slot="calendar"
      data-pending={isPending || undefined}
      {...props}
      today={today ?? todayOutsideView(currentMonth)}
    />
  );
};
Calendar.displayName = 'Calendar';

export { Calendar };
