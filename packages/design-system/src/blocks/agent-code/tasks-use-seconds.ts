import { useEffect, useRef, useState } from 'react';

/**
 * Whole seconds since the pane opened, for the times of what is still running to count on. Read
 * from the clock on every tick, so a tab left in the background catches up when it comes back. The
 * start is set once the pane is mounted: rendering never reads the clock, so the screen can be
 * prerendered.
 */
export function useSeconds(): number {
  const [seconds, setSeconds] = useState(0);
  const start = useRef(0);

  useEffect(() => {
    start.current ||= Date.now();
    const timer = window.setInterval(
      () => setSeconds(Math.floor((Date.now() - start.current) / 1000)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, []);

  return seconds;
}
