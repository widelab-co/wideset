import { useEffect } from 'react';

import { track } from '../lib/track';

/** Counts what a search field was used for: once typing rests, or when the page is left sooner. */
export const useTrackSearch = (query: string) => {
  const term = query.trim().toLowerCase();
  useEffect(() => {
    if (!term) return;
    let sent = false;
    const send = () => {
      if (!sent) sent = track('search', { search_term: term.slice(0, 100) });
    };
    const timer = setTimeout(send, 1000);
    addEventListener('pagehide', send);
    return () => {
      clearTimeout(timer);
      removeEventListener('pagehide', send);
    };
  }, [term]);
};
