import {
  endOfMonth,
  endOfWeek,
  endOfYear,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from 'date-fns';
import { formatDateToISOString, formatISODateToAnotherFormat } from 'src/logic/date';

import {
  type DateRangePickerProps,
  type DateRangePreset,
  dateRangePresetLabels,
  type DateRangeValue,
} from './DateRangePicker.types';

type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** The first day of the week as the calendar grid counts it, so the presets count from the same day. */
export const resolveWeekStartsOn = ({
  weekStartsOn,
  ISOWeek,
  broadcastCalendar,
  locale,
}: Pick<
  DateRangePickerProps,
  'weekStartsOn' | 'ISOWeek' | 'broadcastCalendar' | 'locale'
>): WeekStartsOn => {
  if (ISOWeek || broadcastCalendar) return 1;
  return weekStartsOn ?? locale?.options?.weekStartsOn ?? 0;
};

const buildPresetResolvers = (
  weekStartsOn: WeekStartsOn,
): Record<DateRangePreset, (date: Date) => [Date, Date]> => {
  const weekOptions = { weekStartsOn } as const;
  return {
    custom: (date) => [date, date],
    today: (date) => [date, date],
    yesterday: (date) => [subDays(date, 1), subDays(date, 1)],
    thisWeek: (date) => [startOfWeek(date, weekOptions), endOfWeek(date, weekOptions)],
    lastWeek: (date) => [
      startOfWeek(subWeeks(date, 1), weekOptions),
      endOfWeek(subWeeks(date, 1), weekOptions),
    ],
    thisMonth: (date) => [startOfMonth(date), endOfMonth(date)],
    lastMonth: (date) => [startOfMonth(subMonths(date, 1)), endOfMonth(subMonths(date, 1))],
    thisYear: (date) => [startOfYear(date), endOfYear(date)],
    lastYear: (date) => [startOfYear(subYears(date, 1)), endOfYear(subYears(date, 1))],
  };
};

export const getPresetRange = (
  preset: DateRangePreset,
  today: Date,
  weekStartsOn: WeekStartsOn,
): DateRangeValue => {
  const resolvers = buildPresetResolvers(weekStartsOn);
  const [from, to] = resolvers[preset](startOfDay(today));
  return { from: formatDateToISOString(from), to: formatDateToISOString(to) };
};

/**
 * Whether `range` is still the range `preset` gives today. `custom` always matches, and so does
 * any preset while today is not known yet (server render and hydration), so the server and the
 * client render the same label.
 */
export const presetMatchesRange = (
  preset: DateRangePreset,
  range: DateRangeValue | null | undefined,
  today: Date | undefined,
  weekStartsOn: WeekStartsOn,
): boolean => {
  if (preset === 'custom' || !today) return true;
  const presetRange = getPresetRange(preset, today, weekStartsOn);
  return presetRange.from === range?.from && presetRange.to === range?.to;
};

/** A preset's label: the caller's `presetLabels` entry, or the built-in one when it has none. */
export const getPresetLabel = (
  preset: DateRangePreset,
  presetLabels: DateRangePickerProps['presetLabels'],
): string => presetLabels?.[preset] ?? dateRangePresetLabels[preset];

export const formatRangeDisplay = (
  range: DateRangeValue | null | undefined,
  preset: DateRangePreset | undefined,
  dateFormat: string,
  presetLabels?: DateRangePickerProps['presetLabels'],
): string => {
  if (preset && preset !== 'custom') return getPresetLabel(preset, presetLabels);
  if (!range?.from) return '';
  const fromStr = formatISODateToAnotherFormat(range.from, dateFormat);
  if (!range.to || range.from === range.to) return fromStr ?? '';
  const toStr = formatISODateToAnotherFormat(range.to, dateFormat);
  return `${fromStr} – ${toStr}`;
};
