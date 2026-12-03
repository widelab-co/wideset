import { type RefObject, useEffect } from 'react';

import { hasAccessibleName, warnUnnamed } from './Meter.logic';

/** Warns once after mount when the meter has no label, `aria-label` or `aria-labelledby`. */
export const useUnnamedWarning = (meterRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    if (meterRef.current && !hasAccessibleName(meterRef.current)) warnUnnamed();
  }, [meterRef]);
};
