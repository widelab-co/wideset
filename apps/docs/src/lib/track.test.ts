// @vitest-environment-options { "url": "https://wideset.co/components/button" }
import { beforeEach, describe, expect, it } from 'vitest';

import { allowTracking, pageItem, track, trackCopy, trackManualCopy } from './track';

const events = () => window.dataLayer as Record<string, unknown>[];

beforeEach(() => {
  window.dataLayer = [];
  allowTracking(true);
});

describe('track', () => {
  it('sends nothing, and says so, before the visitor allows analytics', () => {
    allowTracking(false);
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(false);
    expect(events()).toEqual([]);
  });

  it('asks again before every event', () => {
    let consent = true;
    allowTracking(() => consent);
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(true);
    consent = false;
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(false);
    expect(events()).toHaveLength(1);
  });

  it('clears the parameters the event does not use', () => {
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(true);
    expect(events()).toStrictEqual([
      {
        event: 'search',
        component: undefined,
        copy_source: undefined,
        file_name: undefined,
        link_url: undefined,
        metric_name: undefined,
        metric_rating: undefined,
        metric_value: undefined,
        result_position: undefined,
        search_results: 0,
        search_source: 'palette',
        search_term: 'modal',
        tab: undefined,
        theme: undefined,
        theme_scope: undefined,
      },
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

describe('trackManualCopy', () => {
  const copyFrom = (html: string, selector: string) => {
    document.body.innerHTML = html;
    const target = document.querySelector(selector)!;
    document.getSelection()!.selectAllChildren(target);
    trackManualCopy(new Event('copy') as Event & { target: Element });
    return target;
  };

  it('counts text copied from code by its source, without the text', () => {
    copyFrom('<pre><code>import  { Button }\n from x</code></pre>', 'code');
    expect(events()[0]).toMatchObject({
      event: 'copy_text',
      component: 'button',
      copy_source: 'code',
    });
    expect(JSON.stringify(events())).not.toContain('Button }');
  });

  it('tells a table from body text', () => {
    copyFrom('<table><tr><td>variant</td></tr></table><p>Use it</p>', 'td');
    copyFrom('<p>Use it</p>', 'p');
    expect(events().map(({ copy_source }) => copy_source)).toEqual(['table', 'text']);
  });

  it('sends nothing for a field', () => {
    document.body.innerHTML = '<input value="secret">';
    const input = document.querySelector('input')!;
    input.addEventListener('copy', trackManualCopy);
    input.dispatchEvent(new Event('copy', { bubbles: true }));
    expect(events()).toEqual([]);
  });
});
