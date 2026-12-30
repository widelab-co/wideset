import { NOW } from './data';
import { daysBetween, ZONE } from './time-zone';

// One locale for the whole screen; swap it for the user's.
const LOCALE = 'en-US';

const time = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short', timeZone: ZONE });
const dayThisYear = new Intl.DateTimeFormat(LOCALE, {
  month: 'short',
  day: 'numeric',
  timeZone: ZONE,
});
const fullDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeZone: ZONE });
const number = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const usd = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent' });

/** "Today, 9:12 AM", "Yesterday", "Nov 6": as near as it is. */
export const formatModified = (iso: string) => {
  const days = daysBetween(iso, NOW);
  if (days === 0) return `Today, ${time.format(new Date(iso))}`;
  if (days === 1) return 'Yesterday';
  return dayThisYear.format(new Date(iso));
};

/** Nov 10, 2026, 9:12 AM: the full moment. */
export const formatDateTime = (iso: string) =>
  `${fullDate.format(new Date(iso))}, ${time.format(new Date(iso))}`;

/** "Just now", "Today, 9:40 AM": when a comment was posted. */
export const formatPosted = (iso: string) => (iso === NOW ? 'Just now' : formatModified(iso));

/** 2.4 MB, 410 KB: binary units, as file managers show them. */
export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${number.format(bytes / 1024 / 1024)} MB`;

/** A chart's value: $1.24M or $610K for money, 28% for a rate. */
export const formatChartValue = (value: number, unit: 'thousands' | 'percent') =>
  unit === 'percent' ? percent.format(value / 100) : usd.format(value * 1000);
