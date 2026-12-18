// @vitest-environment-options { "url": "https://wideset.co/components/button" }
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { allowTracking } from '../lib/track';
import { useTrackSearch } from './useTrackSearch';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let sendable = () => true;
const Field = ({ query, results }: { query: string; results: number }) => {
  sendable = useTrackSearch(query, results, 'palette');
  return null;
};

const root = createRoot(document.createElement('div'));
const type = (query: string, results = 1) => {
  act(() => root.render(createElement(Field, { query, results })));
  act(() => vi.advanceTimersByTime(1000));
};
const terms = () =>
  (window.dataLayer as { search_term?: string }[]).map((event) => event.search_term);

beforeEach(() => {
  vi.useFakeTimers();
  window.dataLayer = [];
  allowTracking(true);
  type('');
});
afterEach(() => vi.useRealTimers());

describe('useTrackSearch', () => {
  it('sends a search once typing rests', () => {
    type('Modal');
    expect(terms()).toEqual(['modal']);
  });

  it('sends how many results the search showed when it was sent', () => {
    type('zzz', 0);
    expect(window.dataLayer?.at(-1)).toMatchObject({
      search_term: 'zzz',
      search_results: 0,
      search_source: 'palette',
    });
  });

  it('sends nothing typed before consent, even after more typing', () => {
    allowTracking(false);
    type('mod');
    allowTracking(true);
    type('modal');
    expect(terms()).toEqual([]);
  });

  it('marks text typed before consent as not to be sent with a picked result', () => {
    allowTracking(false);
    type('mod');
    allowTracking(true);
    expect(sendable()).toBe(false);
    type('');
    type('tabs');
    expect(sendable()).toBe(true);
  });

  it('sends a new search once the field is cleared', () => {
    allowTracking(false);
    type('mod');
    allowTracking(true);
    type('');
    type('tabs');
    expect(terms()).toEqual(['tabs']);
  });
});
