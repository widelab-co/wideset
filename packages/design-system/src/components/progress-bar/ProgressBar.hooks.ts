import { useEffect } from 'react';

import { warnInvalidMax, warnInvalidValue } from './ProgressBar.logic';

/** Warns once per invalid `value` or `max` instead of on every render. */
export const useInvalidPropWarnings = (value?: number, max?: number) => {
  useEffect(() => warnInvalidValue(value), [value]);
  useEffect(() => warnInvalidMax(max), [max]);
};
