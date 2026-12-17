// @vitest-environment-options { "url": "https://wideset.co/components/button" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { repairConsentCookie, startConsent } from './consent';
import { pageComponent, track, trackCopy } from './track';

const events = () => (window.dataLayer ?? []) as Record<string, unknown>[];
const scripts = () => [...document.querySelectorAll('script')].map((script) => script.src);

beforeEach(() => {
  window.dataLayer = [];
  window.docsAnalytics = undefined;
  window._hsp = undefined;
  window.FsCC = undefined;
  document.head.innerHTML = '';
  document.cookie = 'fs-cc=; Max-Age=0; Path=/';
});

describe('track', () => {
  it('sends nothing before the visitor allows analytics', () => {
    track('search', { search_term: 'modal' });
    expect(events()).toEqual([]);
  });

  it('clears the parameters the event does not use', () => {
    window.docsAnalytics = true;
    track('select_tab', { component: 'button', tab: 'anatomy' });
    track('search', { search_term: 'modal' });
    expect(events()[1]).toStrictEqual({
      event: 'search',
      component: undefined,
      search_term: 'modal',
      tab: undefined,
    });
  });

  it('tells an install command from other code', () => {
    window.docsAnalytics = true;
    trackCopy('pnpm dlx wideset add button');
    trackCopy("import { Button } from '@wideset/react';");
    expect(events().map(({ event, component }) => [event, component])).toEqual([
      ['copy_install_command', 'button'],
      ['copy_code', 'button'],
    ]);
  });
});

describe('pageComponent', () => {
  it.each([
    ['/components/button', 'button'],
    ['/blocks/chat', 'block-chat'],
    ['/components', undefined],
    ['/docs/installation', undefined],
  ])('%s → %s', (path, id) => expect(pageComponent(path)).toBe(id));
});

describe('repairConsentCookie', () => {
  const store = (consents: object) => {
    document.cookie = `fs-cc=${encodeURIComponent(JSON.stringify({ consents }))}; Path=/`;
  };

  it('keeps a choice about analytics alone', () => {
    store({ analytics: true, marketing: false, personalization: false });
    repairConsentCookie();
    expect(document.cookie).toContain('fs-cc=');
  });

  it('drops a choice that granted every category, and one it cannot read', () => {
    store({ analytics: true, marketing: true, personalization: true });
    repairConsentCookie();
    expect(document.cookie).not.toContain('fs-cc=');
    document.cookie = 'fs-cc=broken; Path=/';
    repairConsentCookie();
    expect(document.cookie).not.toContain('fs-cc=');
  });
});

describe('startConsent', () => {
  /** Finsweet's script as the page sees it, with the visitor's choice in `analytics`. */
  const start = (analytics: boolean) => {
    document.body.innerHTML =
      '<div id="cookie-banner"><p data-cookie-choice></p><button fs-cc="deny"></button>' +
      '<button data-allow-analytics></button></div><button data-cookie-settings hidden></button>';
    const state = { analytics, changed: () => {} };
    startConsent();
    const [run] = window.FsCC as unknown as ((consent: unknown) => void)[];
    run({
      banner: {
        displayController: { noTransition: false },
        isReady: () => true,
        open: vi.fn(),
        close: vi.fn(),
        on: vi.fn(),
      },
      store: { userHasConfirmed: () => true, getConsent: () => state.analytics },
      consentController: {
        updateConsents: vi.fn(),
        on: (_: string, listener: () => void) => {
          state.changed = listener;
        },
      },
    });
    return state;
  };
  afterEach(() => vi.unstubAllGlobals());

  it('loads no tracker after a rejection', () => {
    start(false);
    expect(scripts()).toEqual([]);
    expect(window.docsAnalytics).toBeUndefined();
  });

  it('loads Tag Manager and HubSpot once analytics is allowed', () => {
    const state = start(false);
    state.analytics = true;
    state.changed();
    expect(scripts()).toEqual([
      'https://www.googletagmanager.com/gtm.js?id=GTM-KG5BPFDG',
      'https://js.hs-scripts.com/3933010.js',
    ]);
    expect(window.docsAnalytics).toBe(true);
  });

  it('loads nothing outside wideset.co', () => {
    vi.stubGlobal('location', { hostname: 'localhost' });
    start(true);
    expect(scripts()).toEqual([]);
  });
});
