import { useEffect, useLayoutEffect } from 'react';

// Keep: React 18 warns about every useLayoutEffect it renders on the server.
export const useIsomorphicLayoutEffect =
  typeof document === 'undefined' ? useEffect : useLayoutEffect;
