import { NOW } from './data';
import { daysBetween, ZONE } from './time-zone';

const DAY = 24 * 60 * 60 * 1000;
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
// A British short month is "Sept" in Chrome and Node and "Sep" in Safari: write the American one.
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: ZONE });
const time = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: ZONE });

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "6 Nov 2026". */
const formatDate = (iso: string) => {
  const [month, day, year] = date.format(new Date(iso)).split(/\W+/);
  return `${day} ${month} ${year}`;
};

/** "Just now", "12 minutes ago", "Yesterday", "4 days ago"; a week or more back, the date. */
export function formatRelative(iso: string) {
  const then = new Date(iso);
  const days = daysBetween(iso, NOW);
  if (days >= 7) return formatDate(iso);
  if (days > 0) return capitalise(relative.format(-days, 'day'));
  const minutes = Math.round((NOW.getTime() - then.getTime()) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return relative.format(-minutes, 'minute');
  return relative.format(-Math.round(minutes / 60), 'hour');
}

/** The exact moment, for the `title` beside a relative date. */
export const formatDateTime = (iso: string) => `${formatDate(iso)}, ${time.format(new Date(iso))}`;

/** Days until an invitation sent at `iso` expires (7 days later); 0 or less once it has. */
export const daysToExpiry = (iso: string) =>
  Math.round((new Date(iso).getTime() + 7 * DAY - NOW.getTime()) / DAY);

/** "Expires tomorrow", "Expires in 6 days". */
export const formatExpiry = (days: number) => `Expires ${relative.format(days, 'day')}`;
