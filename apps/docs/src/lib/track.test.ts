// @vitest-environment-options { "url": "https://wideset.co/components/button" }
import { beforeEach, describe, expect, it } from 'vitest';

import { allowTracking, pageItem, track, trackCopy } from './track';

const events = () => window.dataLayer as Record<string, unknown>[];

beforeEach(() => {
  window.dataLayer = [];
  allowTracking(true);
});

describe('track', () => {
  it('sends nothing, and says so, before the visitor allows analytics', () => {
    allowTracking(false);
    expect(track('search', { search_term: 'modal' })).toBe(false);
    expect(events()).toEqual([]);
  });

  it('asks again before every event', () => {
    let consent = true;
    allowTracking(() => consent);
    expect(track('search', { search_term: 'modal' })).toBe(true);
    consent = false;
    expect(track('search', { search_term: 'modal' })).toBe(false);
    expect(events()).toHaveLength(1);
  });

  it('clears the parameters the event does not use', () => {
    expect(track('search', { search_term: 'modal' })).toBe(true);
    expect(events()).toStrictEqual([
      { event: 'search', component: undefined, search_term: 'modal', tab: undefined },
    ]);
  });
});

describe('trackCopy', () => {
  it.each([
    'pnpm dlx wideset add button',
    'npx wideset init',
    'npm install @wideset/react @remixicon/react',
    'npx shadcn@latest add @wideset/button @wideset/select',
  ])('counts an install: %s', (text) => {
    trackCopy(text);
    expect(events()[0]).toMatchObject({ event: 'copy_install_command', component: 'button' });
  });

  it.each([
    "import { Button } from '@wideset/react';",
    'npx wideset skills',
    'npm ls @wideset/react',
    'npm install @remixicon/react',
    'npx shadcn@latest registry add @wideset=https://wideset.co/r/{name}.json',
  ])('counts other code: %s', (text) => {
    trackCopy(text);
    expect(events()[0]).toMatchObject({ event: 'copy_code', component: 'button' });
  });
});

describe('pageItem', () => {
  it.each([
    ['/components/button', 'button'],
    ['/blocks/chat', 'block-chat'],
    ['/components', undefined],
    ['/docs/installation', undefined],
  ])('%s → %s', (path, id) => expect(pageItem(path)).toBe(id));
});
