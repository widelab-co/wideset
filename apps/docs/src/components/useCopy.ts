import { useState } from 'react';

import { trackCopy } from '../lib/track';

/**
 * Copies text to the clipboard and counts it (`onCopied`). `copied` is the text for a moment after,
 * for the button's label.
 */
export const useCopy = (onCopied: (text: string) => void = trackCopy) => {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // clipboard unavailable
    }
    setCopied(text);
    setTimeout(() => setCopied((was) => (was === text ? null : was)), 1500);
    onCopied(text);
  };
  return { copied, copy };
};
