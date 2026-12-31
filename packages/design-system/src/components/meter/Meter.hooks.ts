import { type RefObject, useEffect, useRef } from 'react';

import { hasAccessibleName, warnUnnamed } from './Meter.logic';

export const useUnnamedWarning = (
  meterRef: RefObject<HTMLElement | null>,
  hasRegisteredParts: boolean,
) => {
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current || !hasRegisteredParts || !meterRef.current) return;
    hasChecked.current = true;
    if (!hasAccessibleName(meterRef.current)) warnUnnamed();
  }, [meterRef, hasRegisteredParts]);
};
