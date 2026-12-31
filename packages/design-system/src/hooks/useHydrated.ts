import { useSyncExternalStore } from 'react';

const subscribeToNothing = () => () => {};

/** `false` on the server and while its HTML is hydrated, `true` in every other render, the first one of a part mounted in the browser included. */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
