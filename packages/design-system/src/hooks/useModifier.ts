import { useSyncExternalStore } from 'react';

export type Modifier = '⌘' | 'Ctrl';

const subscribe = () => () => {};
const modifierOnClient = (): Modifier =>
  /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl';
const modifierOnServer = (): Modifier => 'Ctrl';

/** `⌘` on Apple devices, `Ctrl` elsewhere, for a `Shortcut.Key`; `Ctrl` until hydration. */
export function useModifier(): Modifier {
  return useSyncExternalStore(subscribe, modifierOnClient, modifierOnServer);
}
