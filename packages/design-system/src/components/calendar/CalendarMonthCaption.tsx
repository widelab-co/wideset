import {
  RiArrowLeftDoubleLine,
  RiArrowLeftSLine,
  RiArrowRightDoubleLine,
  RiArrowRightSLine,
} from '@remixicon/react';
import {
  addMonths,
  differenceInCalendarMonths,
  isAfter,
  isBefore,
  isSameMonth,
  min,
  startOfMonth,
} from 'date-fns';
import { useId, useState } from 'react';
import { useDayPicker } from 'react-day-picker';
import { Button } from 'src/components/button/Button';
import { IconButton } from 'src/components/button/IconButton';
import { Popup } from 'src/components/popup/Popup';

import { useCalendarContext } from './Calendar.context';
import { getMonthIndex } from './Calendar.logic';
import type { CalendarMonthCaptionProps } from './Calendar.types';
import { calendarNavButtonClassName } from './Calendar.variants';
import { CalendarMonthGrid } from './CalendarMonthGrid';
import { CalendarYearGrid } from './CalendarYearGrid';

const DEFAULT_SELECT_MONTH_LABEL = 'Select month';
const DEFAULT_SELECT_YEAR_LABEL = 'Select year';

const CalendarMonthCaption = ({ calendarMonth }: CalendarMonthCaptionProps) => {
  const {
    bounds,
    dateLib,
    isPending,
    numberOfMonths = 1,
    onMonthChange,
    onMonthSelect,
    onYearSelect,
    yearsPerPage = 16,
    monthCaptionAriaLabels: ariaLabels,
    monthGridLabels,
    yearGridLabels,
    motion,
  } = useCalendarContext();
  const { formatters, months } = useDayPicker();
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);

  const monthHintId = useId();
  const yearHintId = useId();
  const monthPickerTitle = monthGridLabels?.title ?? DEFAULT_SELECT_MONTH_LABEL;
  const yearPickerTitle = yearGridLabels?.title ?? DEFAULT_SELECT_YEAR_LABEL;

  const isPickerVisible = isMonthPickerOpen || isYearPickerOpen;
  const date = calendarMonth.date;

  const firstMonth = startOfMonth(min(months.map((month) => month.date)));
  const isFirstMonth = isSameMonth(date, firstMonth);
  const isLastMonth = isSameMonth(date, addMonths(firstMonth, numberOfMonths - 1));
  const isAtStart =
    bounds.earliestFirstMonth !== undefined && !isAfter(firstMonth, bounds.earliestFirstMonth);
  const isAtEnd =
    bounds.latestFirstMonth !== undefined && !isBefore(firstMonth, bounds.latestFirstMonth);

  const offset = differenceInCalendarMonths(date, firstMonth);
  const earliestMonth = bounds.earliestFirstMonth && addMonths(bounds.earliestFirstMonth, offset);
  const latestMonth = bounds.latestFirstMonth && addMonths(bounds.latestFirstMonth, offset);

  const isMonthOutsideBounds = (month: number) => {
    const candidate = date.getFullYear() * 12 + month;
    return (
      (earliestMonth !== undefined && candidate < getMonthIndex(earliestMonth)) ||
      (latestMonth !== undefined && candidate > getMonthIndex(latestMonth))
    );
  };

  const monthLabels =
    monthGridLabels?.months ??
    Array.from({ length: 12 }, (_, month) =>
      dateLib.format(dateLib.newDate(date.getFullYear(), month, 1), 'LLL'),
    );

  const formatYear = (year: number) =>
    formatters.formatYearDropdown(dateLib.newDate(year, 0, 1), dateLib);

  const goBy = (months: number) => () => onMonthChange(addMonths(firstMonth, months));

  const handleMonthPickerOpenChange = (open: boolean) => {
    setIsMonthPickerOpen(open);
    if (open) setIsYearPickerOpen(false);
  };

  const handleYearPickerOpenChange = (open: boolean) => {
    setIsYearPickerOpen(open);
    if (open) setIsMonthPickerOpen(false);
  };

  const handleMonthSelect = (m: number) => {
    onMonthChange(dateLib.addMonths(dateLib.setMonth(date, m), -offset));
    setIsMonthPickerOpen(false);
    onMonthSelect?.(m);
  };

  const handleYearSelect = (y: number) => {
    onMonthChange(dateLib.addMonths(dateLib.setYear(date, y), -offset));
    setIsYearPickerOpen(false);
    onYearSelect?.(y);
  };

  return (
    <div
      data-slot="calendar-month-caption"
      className="h-ws-18 relative flex w-full items-center justify-center"
    >
      {isFirstMonth && !isPending && (
        <span role="status" className="sr-only">
          {months
            .map((month) => formatters.formatCaption(month.date, dateLib.options, dateLib))
            .join(', ')}
        </span>
      )}
      {!isPickerVisible && isFirstMonth && (
        <div className="left-ws-3 gap-ws-5 absolute flex items-center">
          <IconButton
            icon={RiArrowLeftDoubleLine}
            preset="ghost"
            variant="secondary"
            size="sm"
            defaultMotion={motion}
            className={calendarNavButtonClassName}
            aria-disabled={isAtStart || undefined}
            aria-label={ariaLabels?.prevYear ?? 'Previous year'}
            onClick={isAtStart ? undefined : goBy(-12)}
          />
          <IconButton
            icon={RiArrowLeftSLine}
            preset="ghost"
            variant="secondary"
            size="sm"
            defaultMotion={motion}
            className={calendarNavButtonClassName}
            aria-disabled={isAtStart || undefined}
            aria-label={ariaLabels?.prevMonth ?? 'Previous month'}
            onClick={isAtStart ? undefined : goBy(-1)}
          />
        </div>
      )}
      <div className="gap-ws-3 flex items-center justify-center">
        <Popup open={isMonthPickerOpen} onOpenChange={handleMonthPickerOpenChange}>
          <Popup.Trigger asChild>
            <Button
              preset="ghost"
              variant="secondary"
              size="sm"
              defaultMotion={motion}
              className="px-ws-3"
              aria-describedby={monthHintId}
            >
              {formatters.formatMonthDropdown(date, dateLib)}
            </Button>
          </Popup.Trigger>
          <Popup.Container
            align="center"
            sideOffset={4}
            className="w-auto"
            defaultMotion={motion}
            aria-label={monthPickerTitle}
          >
            <CalendarMonthGrid
              selectedMonth={date.getMonth()}
              onMonthSelect={handleMonthSelect}
              title={monthPickerTitle}
              ariaLabel={monthGridLabels?.ariaLabel}
              months={monthLabels}
              isMonthDisabled={isMonthOutsideBounds}
              defaultMotion={motion}
            />
          </Popup.Container>
        </Popup>
        <span id={monthHintId} hidden>
          {ariaLabels?.selectMonth ?? DEFAULT_SELECT_MONTH_LABEL}
        </span>

        <Popup open={isYearPickerOpen} onOpenChange={handleYearPickerOpenChange}>
          <Popup.Trigger asChild>
            <Button
              preset="ghost"
              variant="secondary"
              size="sm"
              defaultMotion={motion}
              className="px-ws-3"
              aria-describedby={yearHintId}
            >
              {formatters.formatYearDropdown(date, dateLib)}
            </Button>
          </Popup.Trigger>
          <Popup.Container
            align="center"
            sideOffset={4}
            className="w-auto"
            defaultMotion={motion}
            aria-label={yearPickerTitle}
          >
            <CalendarYearGrid
              baseYear={date.getFullYear()}
              yearsPerPage={yearsPerPage}
              selectedYear={date.getFullYear()}
              minYear={earliestMonth?.getFullYear()}
              maxYear={latestMonth?.getFullYear()}
              formatYear={formatYear}
              onYearSelect={handleYearSelect}
              title={yearPickerTitle}
              ariaLabel={yearGridLabels?.ariaLabel}
              prevYearsAriaLabel={yearGridLabels?.prevYears}
              nextYearsAriaLabel={yearGridLabels?.nextYears}
              defaultMotion={motion}
            />
          </Popup.Container>
        </Popup>
        <span id={yearHintId} hidden>
          {ariaLabels?.selectYear ?? DEFAULT_SELECT_YEAR_LABEL}
        </span>
      </div>
      {!isPickerVisible && isLastMonth && (
        <div className="right-ws-3 gap-ws-5 absolute flex items-center">
          <IconButton
            icon={RiArrowRightSLine}
            preset="ghost"
            variant="secondary"
            size="sm"
            defaultMotion={motion}
            className={calendarNavButtonClassName}
            aria-disabled={isAtEnd || undefined}
            aria-label={ariaLabels?.nextMonth ?? 'Next month'}
            onClick={isAtEnd ? undefined : goBy(1)}
          />
          <IconButton
            icon={RiArrowRightDoubleLine}
            preset="ghost"
            variant="secondary"
            size="sm"
            defaultMotion={motion}
            className={calendarNavButtonClassName}
            aria-disabled={isAtEnd || undefined}
            aria-label={ariaLabels?.nextYear ?? 'Next year'}
            onClick={isAtEnd ? undefined : goBy(12)}
          />
        </div>
      )}
    </div>
  );
};

CalendarMonthCaption.displayName = 'CalendarMonthCaption';

export { CalendarMonthCaption };
