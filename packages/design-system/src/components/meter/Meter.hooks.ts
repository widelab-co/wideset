import { type RefObject, useEffect, useLayoutEffect, useState } from 'react';

import { hasAccessibleName, warnUnnamed } from './Meter.logic';

/**
 * False on the server and in the first client render, true right after mount, so the root can
 * point ARIA at its parts' ids before they register and drop the ids of parts that never mount.
 */
export const useHasMounted = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useLayoutEffect(() => setHasMounted(true), []);
  return hasMounted;
};

/** Warns once after mount when the meter has no label, `aria-label` or `aria-labelledby`. */
export const useUnnamedWarning = (meterRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    if (meterRef.current && !hasAccessibleName(meterRef.current)) warnUnnamed();
  }, [meterRef]);
};
