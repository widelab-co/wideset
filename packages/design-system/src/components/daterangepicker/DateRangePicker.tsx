import { forwardRef, useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { formatDateToISOString, parseISODate } from 'src/logic/date';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { Calendar } from '../calendar/Calendar';
import { useToday } from '../calendar/Calendar.hooks';
import { DatePickerTrigger } from '../datepicker/DatePickerTrigger';
import { Popup } from '../popup/Popup';
import {
  formatRangeDisplay,
  getPresetRange,
  presetMatchesRange,
  resolveWeekStartsOn,
} from './DateRangePicker.logic';
import type {
  DateRangePickerProps,
  DateRangePreset,
  DateRangeValue,
} from './DateRangePicker.types';
import { DateRangePickerPresets } from './DateRangePickerPresets';

const DateRangePicker = forwardRef<HTMLButtonElement, DateRangePickerProps>(
  (
    {
      className,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      onSelect,
      selected,
      defaultSelected,
      defaultDatePreset,
      activeDatePreset: controlledPreset,
      dateFormat = 'MM/dd/yy',
      placeholder = 'Select date range',
      size,
      preset,
      variant,
      disabled,
      disabledDates,
      showDatePresets = false,
      presetLabels,
      defaultMotion,
      ...calendarProps
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const weekStartsOn = resolveWeekStartsOn(calendarProps);
    const today = useToday(calendarProps.today, calendarProps.timeZone);
    const [isOpen, setIsOpen] = useState(false);
    const [internalRange, setInternalRange] = useState<DateRangeValue | undefined>(
      defaultDatePreset ? undefined : defaultSelected,
    );
    const [initialPreset] = useState(defaultDatePreset);
    const [internalPreset, setInternalPreset] = useState<DateRangePreset | undefined>(
      initialPreset,
    );
    const [draft, setDraft] = useState<DateRange | null>();
    const selectedKey = selected ? `${selected.from}/${selected.to}` : selected;
    const [draftSelectedKey, setDraftSelectedKey] = useState(selectedKey);
    if (selectedKey !== draftSelectedKey) {
      setDraftSelectedKey(selectedKey);
      setDraft(undefined);
    }

    const isRangeControlled = selected !== undefined;
    const isPresetControlled = controlledPreset !== undefined;
    const defaultPresetRange = useMemo(
      () =>
        initialPreset && today ? getPresetRange(initialPreset, today, weekStartsOn) : undefined,
      [initialPreset, today, weekStartsOn],
    );
    const range = isRangeControlled ? selected : (internalRange ?? defaultPresetRange);
    const currentPreset = isPresetControlled
      ? controlledPreset
      : internalPreset && presetMatchesRange(internalPreset, range, today, weekStartsOn)
        ? internalPreset
        : undefined;
    const committedRange: DateRange | undefined = range
      ? {
          from: parseISODate(range.from, calendarProps.timeZone),
          to: parseISODate(range.to, calendarProps.timeZone),
        }
      : undefined;
    const calendarRange = draft === undefined ? committedRange : (draft ?? undefined);

    const handleOpenChange = (open: boolean) => {
      setIsOpen(open);
      setDraft(undefined);
    };

    const handlePresetSelect = (presetKey: DateRangePreset) => {
      if (presetKey === 'custom') {
        if (!isPresetControlled) setInternalPreset('custom');
        setDraft(undefined);
        return;
      }

      if (!today) return;
      const presetRange = getPresetRange(presetKey, today, weekStartsOn);
      if (!isRangeControlled) setInternalRange(presetRange);
      if (!isPresetControlled) setInternalPreset(presetKey);
      setIsOpen(false);
      onSelect?.(presetRange, presetKey);
    };

    const handleCalendarSelect = (dateRange: DateRange | undefined, clickedDay: Date) => {
      const reclickedOneDayRange = !dateRange && calendarRange?.to !== undefined;
      if (reclickedOneDayRange) {
        setDraft({ from: clickedDay, to: undefined });
        return;
      }
      if (!dateRange?.from || !dateRange.to) {
        setDraft(dateRange ?? null);
        return;
      }

      const newRange: DateRangeValue = {
        from: formatDateToISOString(dateRange.from),
        to: formatDateToISOString(dateRange.to),
      };
      if (!isRangeControlled) setInternalRange(newRange);
      if (!isPresetControlled) setInternalPreset('custom');
      setDraft(undefined);
      onSelect?.(newRange, 'custom');
    };

    return (
      <Popup onOpenChange={handleOpenChange} open={isOpen}>
        <Popup.Trigger asChild>
          <DatePickerTrigger
            data-slot="date-range-picker"
            ref={ref}
            id={id}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            className={className}
            placeholder={placeholder}
            value={formatRangeDisplay(range, currentPreset, dateFormat, presetLabels)}
            size={size}
            preset={preset}
            variant={variant}
            disabled={disabled}
            defaultMotion={motion}
          />
        </Popup.Trigger>
        <Popup.Container align="start" className="w-auto" defaultMotion={motion}>
          <div className="flex">
            {showDatePresets && (
              <DateRangePickerPresets
                activeDatePreset={currentPreset}
                onDatePresetSelect={handlePresetSelect}
                presetLabels={presetLabels}
                defaultMotion={motion}
              />
            )}
            <Calendar
              {...calendarProps}
              weekStartsOn={weekStartsOn}
              selected={calendarRange}
              onSelect={handleCalendarSelect}
              mode="range"
              resetOnSelect
              disabled={disabledDates}
              defaultMotion={motion}
            />
          </div>
        </Popup.Container>
      </Popup>
    );
  },
);

DateRangePicker.displayName = 'DateRangePicker';

export { DateRangePicker };
