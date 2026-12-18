import { useEffect, useRef } from 'react';

import { type SearchSource, track, trackingAllowed } from '../lib/track';

/**
 * Counts what a search field was used for, with how many results it showed: once typing rests, or when the page is left sooner.
 * Only a search begun while analytics is allowed: text typed before that is not sent, even when
 * the visitor goes on typing after allowing it, until the field is cleared. Returns whether the
 * current text may be sent with another event, such as the result picked.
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
          search_term: term.slice(0, 100),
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
  return () => !withheld.current;
};
