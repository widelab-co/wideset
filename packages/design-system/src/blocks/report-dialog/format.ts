import { NOW } from './data';
import { daysBetween, ZONE } from './time-zone';

// One locale for the whole screen; swap it for the user's.
const LOCALE = 'en-US';
const MINUTE = 60_000;

const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });
const day = new Intl.DateTimeFormat(LOCALE, { month: 'short', day: 'numeric', timeZone: ZONE });
const fullDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeZone: ZONE });
const time = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short', timeZone: ZONE });

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** How long ago, as a feed says it: "Just now", "35 minutes ago", "Yesterday", then "Nov 6". */
export function formatWhen(iso: string) {
  const then = new Date(iso);
  const minutes = Math.round((NOW.getTime() - then.getTime()) / MINUTE);
  const days = daysBetween(iso, NOW);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return relative.format(-minutes, 'minute');
  if (days === 0) return relative.format(-Math.floor(minutes / 60), 'hour');
  if (days === 1) return capitalize(relative.format(-1, 'day'));
  return day.format(then);
}

/** The exact moment, for the `title` beside a relative time. */
export const formatDateTime = (iso: string) =>
  `${fullDate.format(new Date(iso))}, ${time.format(new Date(iso))}`;
