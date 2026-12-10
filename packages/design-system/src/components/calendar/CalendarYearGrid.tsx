import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import { useState } from 'react';
import { IconButton } from 'src/components/button/IconButton';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import type { CalendarYearGridProps } from './Calendar.types';
import {
  calendarGridCellClassName,
  calendarGridCellSelectedClassName,
  calendarMotionVariants,
  calendarNavButtonClassName,
} from './Calendar.variants';

const getPageStart = (year: number, yearsPerPage: number) => year - (year % yearsPerPage);

const getYearsPage = (displayedYear: number, yearsPerPage: number): number[] => {
  const startYear = getPageStart(displayedYear, yearsPerPage);

  return Array.from({ length: yearsPerPage }, (_, i) => startYear + i);
};

const getOffsetOfYear = (year: number, baseYear: number, yearsPerPage: number) =>
  (getPageStart(year, yearsPerPage) - getPageStart(baseYear, yearsPerPage)) / yearsPerPage;

const CalendarYearGrid = ({
  baseYear,
  selectedYear,
  yearsPerPage = 16,
  minYear,
  maxYear,
  formatYear = String,
  onYearSelect,
  title = 'Select year',
  ariaLabel = 'Year selection',
  prevYearsAriaLabel = 'Previous years',
  nextYearsAriaLabel = 'Next years',
  defaultMotion,
}: CalendarYearGridProps) => {
  const motion = useDefaultMotion(defaultMotion);
  const [pageOffset, setPageOffset] = useState(0);
  const firstOffset =
    minYear === undefined ? -Infinity : getOffsetOfYear(minYear, baseYear, yearsPerPage);
  const lastOffset =
    maxYear === undefined ? Infinity : getOffsetOfYear(maxYear, baseYear, yearsPerPage);
  const clampOffset = (offset: number) => Math.min(Math.max(offset, firstOffset), lastOffset);
  const shownOffset = clampOffset(pageOffset);
  const displayedYear = baseYear + shownOffset * yearsPerPage;
  const years = getYearsPage(displayedYear, yearsPerPage);
  const isYearOutsideBounds = (year: number) =>
    (minYear !== undefined && year < minYear) || (maxYear !== undefined && year > maxYear);
  const isFirstPage = minYear !== undefined && years[0] <= minYear;
  const isLastPage = maxYear !== undefined && years[years.length - 1] >= maxYear;

  return (
    <div data-slot="calendar-year-grid" className="p-ws-5" role="listbox" aria-label={ariaLabel}>
      <div className="h-ws-18 gap-ws-5 flex items-center">
        <IconButton
          icon={RiArrowLeftSLine}
          preset="ghost"
          variant="secondary"
          size="md"
          defaultMotion={motion}
          className={calendarNavButtonClassName}
          aria-label={prevYearsAriaLabel}
          aria-disabled={isFirstPage || undefined}
          onClick={
            isFirstPage ? undefined : () => setPageOffset((offset) => clampOffset(offset) - 1)
          }
          data-testid="prev-year-button"
        />
        <div className="text-ws-static-strong typography-body-strong-md p-ws-3 flex grow items-center justify-center text-center">
          {title}
        </div>
        <IconButton
          icon={RiArrowRightSLine}
          preset="ghost"
          variant="secondary"
          size="md"
          defaultMotion={motion}
          className={calendarNavButtonClassName}
          aria-label={nextYearsAriaLabel}
          aria-disabled={isLastPage || undefined}
          onClick={
            isLastPage ? undefined : () => setPageOffset((offset) => clampOffset(offset) + 1)
          }
          data-testid="next-year-button"
        />
      </div>
      <div className="grid min-w-[280px] grid-cols-4">
        {years.map((year) => {
          const isSelected = selectedYear === year;
          const isDisabled = isYearOutsideBounds(year);

          return (
            <button
              key={year}
              role="option"
              type="button"
              aria-selected={isSelected}
              aria-disabled={isDisabled || undefined}
              onClick={isDisabled ? undefined : () => onYearSelect?.(year)}
              className={cn(
                calendarGridCellClassName,
                calendarMotionVariants({ enabled: motion }),
                isSelected && calendarGridCellSelectedClassName,
              )}
            >
              {formatYear(year)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

CalendarYearGrid.displayName = 'CalendarYearGrid';

export { CalendarYearGrid };
