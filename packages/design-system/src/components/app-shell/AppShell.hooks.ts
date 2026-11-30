import * as React from 'react';

// React 18 warns about useLayoutEffect during server rendering.
export const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;
