import { useEffect, useRef } from 'react';

import { type SearchSource, track, trackingAllowed } from '../lib/track';

/**
 * Counts a search in a field and how many results it showed, once typing rests or when the page
 * is left sooner. The text typed is never sent. Only a search begun while analytics is allowed
 * counts: one typed before that does not, even after more typing, until the field is cleared.
 */
export const useTrackSearch = (query: string, results: number, source: SearchSource) => {
  const term = query.trim().toLowerCase();
  const withheld = useRef(false);
  const shown = useRef(results);
  shown.current = results;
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
      if (!sent)
        sent = track('search', {
          search_results: shown.current,
          search_source: source,
        });
    };
    const timer = setTimeout(send, 1000);
    addEventListener('pagehide', send);
    return () => {
      clearTimeout(timer);
      removeEventListener('pagehide', send);
    };
  }, [term, source]);
};
