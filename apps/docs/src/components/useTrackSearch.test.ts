// @vitest-environment-options { "url": "https://wideset.co/components/button" }
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { allowTracking } from '../lib/track';
import { useTrackSearch } from './useTrackSearch';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const Field = ({ query }: { query: string }) => {
  useTrackSearch(query);
  return null;
};

const root = createRoot(document.createElement('div'));
const type = (query: string) => {
  act(() => root.render(createElement(Field, { query })));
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

  it('sends nothing typed before consent, even after more typing', () => {
    allowTracking(false);
    type('mod');
    allowTracking(true);
    type('modal');
    expect(terms()).toEqual([]);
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
