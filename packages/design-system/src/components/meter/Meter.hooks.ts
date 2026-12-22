import { type RefObject, useEffect } from 'react';

import { hasAccessibleName, warnUnnamed } from './Meter.logic';

export const useUnnamedWarning = (meterRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    if (meterRef.current && !hasAccessibleName(meterRef.current)) warnUnnamed();
  }, [meterRef]);
};
