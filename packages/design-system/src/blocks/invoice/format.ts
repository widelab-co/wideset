// One locale and time zone for the whole screen; swap them for the user's.
const LOCALE = 'en-US';
const ZONE = 'UTC';

const usd = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'USD' });
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 2 });
// Dates are calendar days (`2026-10-01`), parsed as UTC midnight: format them in UTC too.
const date = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const dayMonth = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const fullDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeZone: ZONE });
const time = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short', timeZone: ZONE });

export const formatUsd = (value: number) => usd.format(value);
export const formatPercent = (rate: number) => percent.format(rate);
export const formatDate = (iso: string) => date.format(new Date(iso));
/** Oct 1, 2026, 9:01 AM. */
export const formatDateTime = (iso: string) =>
  `${fullDate.format(new Date(iso))}, ${time.format(new Date(iso))}`;
/** Oct 1 – Oct 31, 2026. */
export const formatPeriod = (from: string, to: string) => {
  const start = from.slice(0, 4) === to.slice(0, 4) ? dayMonth : date;
  return `${start.format(new Date(from))} – ${date.format(new Date(to))}`;
};
