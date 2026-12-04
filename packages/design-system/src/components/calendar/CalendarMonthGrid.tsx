import { format } from 'date-fns';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import type { CalendarMonthGridProps } from './Calendar.types';
import {
  calendarGridCellClassName,
  calendarGridCellSelectedClassName,
  calendarMotionVariants,
} from './Calendar.variants';

const monthNames = (locale: CalendarMonthGridProps['locale']) =>
  Array.from({ length: 12 }, (_, month) => format(new Date(2000, month, 1), 'LLL', { locale }));

const CalendarMonthGrid = ({
  selectedMonth,
  onMonthSelect,
  title = 'Select month',
  ariaLabel = 'Month selection',
  months,
  locale,
  isMonthDisabled,
  defaultMotion,
}: CalendarMonthGridProps) => {
  const motion = useDefaultMotion(defaultMotion);
  const labels = months ?? monthNames(locale);
  return (
    <div data-slot="calendar-month-grid" className="p-ws-5" role="listbox" aria-label={ariaLabel}>
      <div className="text-ws-static-strong typography-body-strong-md h-ws-18 p-ws-3 flex items-center justify-center text-center">
        {title}
      </div>
      <div className="grid min-w-[280px] grid-cols-3">
        {labels.map((month, index) => {
          const isSelected = selectedMonth === index;

          return (
            <button
              key={month}
              role="option"
              type="button"
              aria-selected={isSelected}
              disabled={isMonthDisabled?.(index)}
              onClick={() => onMonthSelect?.(index)}
              className={cn(
                calendarGridCellClassName,
                calendarMotionVariants({ enabled: motion }),
                isSelected && calendarGridCellSelectedClassName,
              )}
            >
              {month}
            </button>
          );
        })}
      </div>
    </div>
  );
};

CalendarMonthGrid.displayName = 'CalendarMonthGrid';

export { CalendarMonthGrid };
