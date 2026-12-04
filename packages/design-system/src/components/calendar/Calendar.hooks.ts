import { addDays, startOfDay } from 'date-fns';
import { useSyncExternalStore } from 'react';

let cachedToday: Date | undefined;

const getToday = () => {
  const today = startOfDay(Date.now());
  if (cachedToday?.getTime() !== today.getTime()) cachedToday = today;
  return cachedToday;
};

const getServerToday = () => undefined;

const subscribeToMidnight = (onChange: () => void) => {
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    const now = Date.now();
    timer = setTimeout(
      () => {
        onChange();
        schedule();
      },
      addDays(startOfDay(now), 1).getTime() - now,
    );
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible') onChange();
  };
  schedule();
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', onVisible);
  };
};

/**
 * Today's date in the viewer's time zone, or `undefined` while it is not known: during a server
 * render and the hydration that follows it. Reading the clock there would fail a Next.js
 * prerender, and the server's date is not the viewer's. A `today` the caller passes wins.
 */
export const useToday = (today?: Date): Date | undefined => {
  const viewerToday = useSyncExternalStore(subscribeToMidnight, getToday, getServerToday);
  return today ?? viewerToday;
};
