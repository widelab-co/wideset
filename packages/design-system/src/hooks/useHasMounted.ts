import { useSyncExternalStore } from 'react';

const subscribeToNothing = () => () => {};

/** `false` in the server's HTML and the render that hydrates it, `true` in every render after. */
export const useHasMounted = () =>
  useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
