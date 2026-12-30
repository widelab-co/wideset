// One locale for the whole screen; swap it for the user's, and the order in `formatDayMonth`.
const LOCALE = 'en-GB';

const euro = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const count = new Intl.NumberFormat(LOCALE);
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent' });
// Days are calendar days (`2026-11-27`), parsed as UTC midnight: format them in UTC too.
// A British short month is "Sept" in Chrome and Node and "Sep" in Safari: write the American one.
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const time = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short', timeZone: 'UTC' });
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const formatEuro = (value: number) => euro.format(value);
export const formatCount = (value: number) => count.format(value);
export const formatPercent = (value: number) => percent.format(value);
/** "27 Nov". */
const formatDayMonth = (iso: string) => {
  const [month, day] = date.format(new Date(iso)).split(/\W+/);
  return `${day} ${month}`;
};
/** "27 Nov 2026". */
export const formatDay = (iso: string) =>
  `${formatDayMonth(iso)} ${new Date(iso).getUTCFullYear()}`;
/** The full date and time, for the `title` of a relative time. */
export const formatDateTime = (iso: string) => `${formatDay(iso)}, ${time.format(new Date(iso))}`;

/**
 * How long ago, the way a timeline reads it: hours today, days for the last few days
 * ("Yesterday", "3 days ago"), then the date (with the year once it is another year's).
 */
export function formatAgo(iso: string, now: string) {
  const days = (Date.parse(now.slice(0, 10)) - Date.parse(iso.slice(0, 10))) / DAY;
  const text =
    days === 0
      ? relative.format(
          -Math.max(1, Math.round((Date.parse(now) - Date.parse(iso)) / HOUR)),
          'hour',
        )
      : days < 4
        ? relative.format(-days, 'day')
        : iso.slice(0, 4) === now.slice(0, 4)
          ? formatDayMonth(iso)
          : formatDay(iso);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
