import { format, formatISO, parse } from 'date-fns';
import { TZDate } from 'react-day-picker';
import { DATE_FORMAT, DATE_ISO_FORMAT, DATE_PARSE_REFERENCE } from 'src/consts';

export const formatDateToISOString = (day: Date | undefined) =>
  day && formatISO(day, { representation: 'date' });

export const formatISODateToAnotherFormat = (
  day: string | undefined,
  dateFormat: string = DATE_FORMAT,
) => (day ? format(parseISODate(day)!, dateFormat) : undefined);

/** The day's midnight in `timeZone`, or in the browser's time zone when omitted. */
export const parseISODate = (day: string | undefined, timeZone?: string) => {
  if (!day) return undefined;
  const date = parse(day, DATE_ISO_FORMAT, DATE_PARSE_REFERENCE);
  return timeZone
    ? new TZDate(date.getFullYear(), date.getMonth(), date.getDate(), timeZone)
    : date;
};
