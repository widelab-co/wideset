// One locale for the whole screen; swap it for the user's.
const LOCALE = 'en-US';

const count = new Intl.NumberFormat(LOCALE);
const usd = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'USD' });
const usdWhole = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', minimumFractionDigits: 2 });
// Dates are calendar days (`2025-02-12`), parsed as UTC midnight: format them in UTC too.
// Keep: en-GB writes "Sept" in Node and Chrome, "Sep" in Safari, and the mismatch breaks hydration.
const monthDay = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC' });

export const formatCount = (value: number) => count.format(value);
export const formatUsd = (value: number) => usd.format(value);
export const formatUsdWhole = (value: number) => usdWhole.format(value);
/** Unsigned: the arrow beside it carries the direction. */
export const formatChange = (value: number) => percent.format(Math.abs(value));
export const formatDay = (iso: string) => {
  const [month, day] = monthDay.format(new Date(iso)).split(' ');
  return `${day} ${month}`;
};
export const formatDayPadded = (iso: string) => {
  const [month, day] = monthDay.format(new Date(iso)).split(' ');
  return `${day.padStart(2, '0')} ${month}`;
};
export const formatDate = (iso: string) => isoDate.format(new Date(iso));
