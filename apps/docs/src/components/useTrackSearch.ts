import { useEffect, useRef } from 'react';

import { track, trackingAllowed } from '../lib/track';

/**
 * Counts what a search field was used for: once typing rests, or when the page is left sooner.
 * Only a search begun while analytics is allowed: text typed before that is not sent, even when
 * the visitor goes on typing after allowing it, until the field is cleared.
 */
export const useTrackSearch = (query: string) => {
  const term = query.trim().toLowerCase();
  const withheld = useRef(false);
  useEffect(() => {
    if (!term) {
      withheld.current = false;
      return;
    }
    if (withheld.current || !trackingAllowed()) {
      withheld.current = true;
      return;
    }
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
