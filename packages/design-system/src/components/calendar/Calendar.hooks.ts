import { addDays, startOfDay } from 'date-fns';
import { useCallback, useSyncExternalStore } from 'react';
import { TZDate } from 'react-day-picker';

const cachedToday = new Map<string, Date>();

const now = (timeZone?: string) => (timeZone ? TZDate.tz(timeZone) : new Date());

const getToday = (timeZone?: string) => {
  const key = timeZone ?? '';
  const today = startOfDay(now(timeZone));
  const cached = cachedToday.get(key);
  if (cached?.getTime() === today.getTime()) return cached;
  cachedToday.set(key, today);
  return today;
};

const getServerToday = () => undefined;

const subscribeToMidnight = (onChange: () => void, timeZone?: string) => {
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    const current = now(timeZone);
    timer = setTimeout(
      () => {
        onChange();
        schedule();
      },
      addDays(startOfDay(current), 1).getTime() - current.getTime(),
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
 * Today's date in `timeZone` (the viewer's time zone when omitted), or `undefined` during a server
 * render and the hydration that follows it.
 */
export const useToday = (today?: Date, timeZone?: string): Date | undefined => {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToMidnight(onChange, timeZone),
    [timeZone],
  );
  const getSnapshot = useCallback(() => getToday(timeZone), [timeZone]);
  const viewerToday = useSyncExternalStore(subscribe, getSnapshot, getServerToday);
  return today ?? viewerToday;
};
