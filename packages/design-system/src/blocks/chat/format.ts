import { NOW } from './data';
import { daysBetween, ZONE } from './time-zone';

// One locale for the whole screen; swap it for the user's.
const LOCALE = 'en-US';

const time = new Intl.DateTimeFormat(LOCALE, {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: ZONE,
});
const fullDay = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: ZONE,
});
const fullDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeZone: ZONE });

/** The day over a group of messages: "Today", "Yesterday", "Friday, November 6". */
export function formatDay(iso: string) {
  const days = daysBetween(iso, NOW);
  if (days === 0) return 'Today';
  return days === 1 ? 'Yesterday' : fullDay.format(new Date(iso));
}

/** When a message was sent: the day is on the line above it, so the time is enough. */
export const formatTime = (iso: string) => time.format(new Date(iso));

/** The exact moment, for the `title` beside a short time. */
export const formatDateTime = (iso: string) =>
  `${fullDate.format(new Date(iso))}, ${time.format(new Date(iso))}`;
