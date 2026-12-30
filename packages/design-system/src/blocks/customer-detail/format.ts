import { dayOf, daysBetween, ZONE } from './time-zone';

// One locale for the whole screen; swap it for the user's. Dates are written by `formatDay`.
const LOCALE = 'en-GB';

const euro = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const count = new Intl.NumberFormat(LOCALE);
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent' });
// Days are calendar days (`2026-11-27`), parsed as UTC midnight: format them in UTC too.
// Keep: en-GB writes "Sept" in Node and Chrome, "Sep" in Safari, and the mismatch breaks hydration.
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const time = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short', timeZone: ZONE });
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });

const HOUR = 3_600_000;

export const formatEuro = (value: number) => euro.format(value);
export const formatCount = (value: number) => count.format(value);
export const formatPercent = (value: number) => percent.format(value);
const partsOf = (iso: string) => {
  const [month, day, year] = date.format(new Date(dayOf(iso))).split(/\W+/);
  return { dayMonth: `${day} ${month}`, year };
};
/** "27 Nov 2026". */
export const formatDay = (iso: string) => {
  const { dayMonth, year } = partsOf(iso);
  return `${dayMonth} ${year}`;
};
/** The full date and time, for the `title` of a relative time. */
export const formatDateTime = (iso: string) => `${formatDay(iso)}, ${time.format(new Date(iso))}`;

/**
 * How long ago, the way a timeline reads it: hours today, days for the last few days
 * ("Yesterday", "3 days ago"), then the date (with the year once it is another year's).
 */
export function formatAgo(iso: string, now: string) {
  const days = daysBetween(iso, now);
  const text =
    days === 0
      ? relative.format(
          -Math.max(1, Math.round((Date.parse(now) - Date.parse(iso)) / HOUR)),
          'hour',
        )
      : days < 4
        ? relative.format(-days, 'day')
        : partsOf(iso).year === partsOf(now).year
          ? partsOf(iso).dayMonth
          : formatDay(iso);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
