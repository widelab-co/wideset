import { useEffect, useRef, useState } from 'react';

/**
 * Seconds left before an action may run again, and a way to start the wait over. It counts to a
 * deadline rather than counting ticks, so a throttled background tab still shows the right time.
 * The deadline is set once the screen is mounted: rendering never reads the clock, so the screen
 * can be prerendered.
 */
export function useCooldown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  const deadline = useRef(0);
  const counting = left > 0;
  useEffect(() => {
    if (!counting) return;
    deadline.current ||= Date.now() + seconds * 1000;
    const timer = window.setInterval(() => {
      setLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [counting, seconds]);
  const restart = () => {
    deadline.current = Date.now() + seconds * 1000;
    setLeft(seconds);
  };
  return [left, restart] as const;
}

/** Seconds as minutes and seconds, `0:30`. */
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
