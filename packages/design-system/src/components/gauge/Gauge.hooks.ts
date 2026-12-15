import { useEffect } from 'react';

import { warnInvalidMax, warnInvalidValue } from './Gauge.logic';

/** Warns once per invalid `value` or `max` instead of on every render. */
export const useInvalidPropWarnings = (component: string, value?: number, max?: number) => {
  useEffect(() => warnInvalidValue(component, value), [component, value]);
  useEffect(() => warnInvalidMax(component, max), [component, max]);
};
