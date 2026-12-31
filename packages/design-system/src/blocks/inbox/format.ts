import { NOW } from './data';
import { daysBetween, ZONE } from './time-zone';

// One locale for the whole screen; swap it for the user's.
const LOCALE = 'en-US';

const time = new Intl.DateTimeFormat(LOCALE, {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: ZONE,
});
const day = new Intl.DateTimeFormat(LOCALE, { month: 'short', day: 'numeric', timeZone: ZONE });
const fullDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeZone: ZONE });

/** Whole calendar days between `iso` and now: 0 today, 1 yesterday. */
const daysAgo = (iso: string) => daysBetween(iso, NOW);

/** When a conversation last moved, as short as a list row needs: "8:47 AM", "Yesterday", "Nov 6". */
export function formatListTime(iso: string) {
  const days = daysAgo(iso);
  if (days === 0) return time.format(new Date(iso));
  return days === 1 ? 'Yesterday' : day.format(new Date(iso));
}

/** When a message was sent: the time today, the day and the time before that. */
export function formatMessageTime(iso: string) {
  const at = new Date(iso);
  return daysAgo(iso) === 0 ? time.format(at) : `${day.format(at)}, ${time.format(at)}`;
}

/** The exact moment, for the `title` beside a short time. */
export const formatDateTime = (iso: string) =>
  `${fullDate.format(new Date(iso))}, ${time.format(new Date(iso))}`;
