import { useSyncExternalStore } from 'react';

export type Modifier = '⌘' | 'Ctrl';

const subscribe = () => () => {};
const modifierOnClient = (): Modifier =>
  /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl';
const modifierOnServer = (): Modifier => 'Ctrl';

/**
 * The primary shortcut modifier on the user's platform: `⌘` on Apple devices, `Ctrl` elsewhere,
 * for a `Shortcut.Key`. The server, which cannot tell the platform, renders `Ctrl`, and the
 * browser switches to `⌘` after hydration, so a server-rendered page does not mismatch.
 */
export function useModifier(): Modifier {
  return useSyncExternalStore(subscribe, modifierOnClient, modifierOnServer);
}
