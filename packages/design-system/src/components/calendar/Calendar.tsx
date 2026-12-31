import { startOfMonth, subMonths } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import * as React from 'react';
import { DateLib, DayPicker } from 'react-day-picker';
import { DATE_PARSE_REFERENCE } from 'src/consts';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { CalendarContext, type CalendarContextValue } from './Calendar.context';
import { useToday } from './Calendar.hooks';
import { clampMonth, getMonthBounds, getNavigationRange, toZone } from './Calendar.logic';
import type { CalendarProps } from './Calendar.types';
import {
  calendarClassNames,
  calendarMotionVariants,
  calendarRootClassName,
} from './Calendar.variants';
import { CalendarFooter } from './CalendarFooter';
import { CalendarMonthCaption } from './CalendarMonthCaption';
import { CalendarRoot } from './CalendarRoot';

const getInitialDate = (props: CalendarProps, defaultMonth?: Date): Date | undefined => {
  if (defaultMonth) return defaultMonth;

  if (props.mode === 'range' && props.selected?.from instanceof Date) {
    return props.selected.from;
  }

  if (props.mode === 'single' && props.selected instanceof Date) {
    return props.selected;
  }

  if (props.mode === 'multiple' && props.selected?.length) {
    return new Date(Math.min(...props.selected.map((date) => date.getTime())));
  }

  return props.today;
};

const getInitialMonth = (props: CalendarProps, defaultMonth?: Date): Date | undefined => {
  const date = toZone(getInitialDate(props, defaultMonth), props.timeZone);
  return date && startOfMonth(date);
};

const todayOutsideView = (month: Date) => subMonths(month, 2);

const Calendar = ({
  ref,
  className,
  classNames,
  showOutsideDays = false,
  hideNavigation = true,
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

  const {
    startMonth: startMonthProp,
    endMonth: endMonthProp,
    fromMonth,
    toMonth,
    fromYear,
    toYear,
    timeZone,
  } = props;
  const { startMonth, endMonth } = React.useMemo(
    () =>
      getNavigationRange({
        startMonth: startMonthProp,
        endMonth: endMonthProp,
        fromMonth,
        toMonth,
        fromYear,
        toYear,
        timeZone,
      }),
    [startMonthProp, endMonthProp, fromMonth, toMonth, fromYear, toYear, timeZone],
  );

  const bounds = React.useMemo(
    () => getMonthBounds(startMonth, endMonth, props.numberOfMonths),
    [startMonth, endMonth, props.numberOfMonths],
  );

  const [internalMonth, setInternalMonth] = React.useState<Date | undefined>(() => {
    const initialMonth = getInitialMonth(props, defaultMonth);
    return controlledMonth ?? (initialMonth && clampMonth(initialMonth, bounds));
  });

  const todayMonth = today && startOfMonth(today);
  if (!isControlled && internalMonth === undefined && todayMonth) {
    setInternalMonth(clampMonth(todayMonth, bounds));
  }

  const knownMonth = controlledMonth ?? internalMonth ?? todayMonth;
  const isPending = knownMonth === undefined;
  const currentMonth = knownMonth ? clampMonth(knownMonth, bounds) : DATE_PARSE_REFERENCE;

  const handleMonthChange = React.useCallback(
    (requestedMonth: Date) => {
      const nextMonth = clampMonth(requestedMonth, bounds);
      if (!isControlled) {
        setInternalMonth(nextMonth);
      }
      onMonthChange?.(nextMonth);
    },
    [bounds, isControlled, onMonthChange],
  );

  const dateLib = React.useMemo(
    () =>
      new DateLib(
        {
          locale: { ...enUS, ...props.locale },
          timeZone: props.timeZone,
          numerals: props.numerals,
        },
        props.dateLib,
      ),
    [props.locale, props.timeZone, props.numerals, props.dateLib],
  );

  const context = React.useMemo<CalendarContextValue>(
    () => ({
      bounds,
      dateLib,
      numberOfMonths: props.numberOfMonths,
      onMonthChange: handleMonthChange,
      onMonthSelect,
      onYearSelect,
      yearsPerPage,
      monthCaptionAriaLabels,
      monthGridLabels,
      yearGridLabels,
      motion,
      ref,
    }),
    [
      bounds,
      dateLib,
      props.numberOfMonths,
      handleMonthChange,
      onMonthSelect,
      onYearSelect,
      yearsPerPage,
      monthCaptionAriaLabels,
      monthGridLabels,
      yearGridLabels,
      motion,
      ref,
    ],
  );

  return (
    <CalendarContext value={context}>
      <DayPicker
        key={props.autoFocus && !today ? 'awaiting-today' : 'today'}
        month={currentMonth}
        onMonthChange={handleMonthChange}
        showOutsideDays={showOutsideDays}
        hideNavigation={hideNavigation}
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
          MonthCaption: CalendarMonthCaption,
          Root: CalendarRoot,
          ...omitUndefined(components ?? {}),
        }}
        footer={footer && <CalendarFooter footer={footer} />}
        data-slot="calendar"
        data-pending={isPending || undefined}
        {...props}
        fromMonth={toZone(fromMonth, timeZone)}
        toMonth={toZone(toMonth, timeZone)}
        today={today ?? todayOutsideView(currentMonth)}
      />
    </CalendarContext>
  );
};
Calendar.displayName = 'Calendar';

export { Calendar };
