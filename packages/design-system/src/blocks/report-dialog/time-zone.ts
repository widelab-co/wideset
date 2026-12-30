/** The time zone every time on the screen is read in; swap it for the user's. */
export const ZONE = 'UTC';

const DAY = 86_400_000;
const day = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: ZONE,
});

/** The calendar day a moment falls on in `ZONE`: `2026-11-10`. A bare day is itself. */
export function dayOf(moment: string | Date) {
  if (typeof moment === 'string' && moment.length === 10) return moment;
  const [month, date, year] = day.format(new Date(moment)).split('/');
  return `${year}-${month}-${date}`;
}

/** Whole calendar days from one moment to another: 0 on the same day. */
export const daysBetween = (from: string | Date, to: string | Date) =>
  (Date.parse(dayOf(to)) - Date.parse(dayOf(from))) / DAY;
