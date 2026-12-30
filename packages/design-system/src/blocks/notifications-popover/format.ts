import { dayOf, daysBetween, ZONE } from './time-zone';

// One locale and currency for the whole screen; swap them for the user's.
const LOCALE = 'en-US';

const usd = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
// Days are calendar days (`2026-11-10`), parsed as UTC midnight: format them in UTC too.
const longDay = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});
const shortDay = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const time = new Intl.DateTimeFormat(LOCALE, {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: ZONE,
});
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });

export const formatUsd = (value: number) => usd.format(value);
/** Tuesday, November 10. */
export const formatLongDay = (iso: string) => longDay.format(new Date(iso));
/** 11:30 AM. */
export const formatTime = (iso: string) => time.format(new Date(iso));

/** A day as the week reads it: `Today`, `Tomorrow`, then `Thu, Nov 12`. */
export function formatDay(iso: string, today: string) {
  const away = daysBetween(today, iso);
  if (away < 0 || away > 1) return shortDay.format(new Date(dayOf(iso)));
  const text = relative.format(away, 'day');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The popover's day groups, newest first. */
export const GROUPS = ['Today', 'Yesterday', 'Earlier'] as const;
export type Group = (typeof GROUPS)[number];

/** Which day group a local date and time falls in, counted from `today`. */
export function groupOf(iso: string, today: string): Group {
  const away = daysBetween(iso, today);
  return away <= 0 ? 'Today' : away === 1 ? 'Yesterday' : 'Earlier';
}
