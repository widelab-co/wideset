import * as React from 'react';

// Keep: React 18 warns about useLayoutEffect during server rendering.
export const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;
