import { type RefObject, useEffect, useLayoutEffect, useState } from 'react';

import { hasAccessibleName, warnUnnamed } from './Meter.logic';

export const useHasMounted = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useLayoutEffect(() => setHasMounted(true), []);
  return hasMounted;
};

export const useUnnamedWarning = (meterRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    if (meterRef.current && !hasAccessibleName(meterRef.current)) warnUnnamed();
  }, [meterRef]);
};
