// @vitest-environment-options { "url": "https://wideset.co/components/button" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { repairConsentCookie, startConsent } from './consent';
import { allowTracking, track } from './track';

const scripts = () => [...document.querySelectorAll('script')].map((script) => script.src);
const store = (consents: object) => {
  document.cookie = `fs-cc=${encodeURIComponent(JSON.stringify({ consents }))}; Path=/`;
};
const choice = (analytics: boolean) =>
  store({ analytics, marketing: false, personalization: false });

beforeEach(() => {
  allowTracking(false);
  window.dataLayer = [];
  window._hsp = undefined;
  window.FsCC = undefined;
  document.head.innerHTML = '';
  for (const name of ['fs-cc', '_ga']) document.cookie = `${name}=; Max-Age=0; Path=/`;
});
afterEach(() => vi.unstubAllGlobals());

describe('repairConsentCookie', () => {
  it('keeps a choice about analytics alone', () => {
    choice(true);
    repairConsentCookie();
    expect(document.cookie).toContain('fs-cc=');
  });

  it('drops a choice that granted every category', () => {
    store({ analytics: true, marketing: true, personalization: true });
    repairConsentCookie();
    expect(document.cookie).not.toContain('fs-cc=');
  });

  it('drops a choice it cannot read', () => {
    document.cookie = 'fs-cc=broken; Path=/';
    repairConsentCookie();
    expect(document.cookie).not.toContain('fs-cc=');
  });
});

describe('startConsent', () => {
  /** Runs the page's side against a stand-in for Finsweet's script holding the visitor's choice. */
  const start = (analytics: boolean, hostname = 'wideset.co') => {
    const reload = vi.fn();
    vi.stubGlobal('location', { hostname, reload, pathname: '/' });
    document.body.innerHTML =
      '<div id="cookie-banner"><p data-cookie-choice></p><button fs-cc="deny">Reject</button>' +
      '<button data-allow-analytics>Allow</button></div><a href="/docs/introduction">Home</a>' +
      '<input aria-label="Search" /><button data-cookie-settings hidden>Cookie settings</button>';
    choice(analytics);
    let allowed = analytics;
    let changed = () => {};
    const bannerListeners: Record<string, () => void> = {};
    const banner = {
      displayController: {},
      isReady: () => true,
      on: (event: string, listener: () => void) => {
        bannerListeners[event] = listener;
      },
      open: vi.fn(),
      close: () => bannerListeners.close?.(),
    };
    startConsent();
    const [run] = window.FsCC as unknown as ((consent: unknown) => void)[];
    run({
      banner,
      store: { userHasConfirmed: () => true, getConsent: () => allowed },
      consentController: {
        updateConsents: () => {},
        on: (_: string, listener: () => void) => {
          changed = listener;
        },
      },
    });
    const choose = (value: boolean) => {
      allowed = value;
      choice(value);
      changed();
    };
    return { choose, reload, banner };
  };

  it('loads no tracker after a rejection', () => {
    start(false);
    expect(scripts()).toEqual([]);
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(false);
  });

  it('loads Tag Manager and HubSpot once analytics is allowed', () => {
    start(false).choose(true);
    expect(scripts()).toEqual([
      'https://www.googletagmanager.com/gtm.js?id=GTM-KG5BPFDG',
      'https://js.hs-scripts.com/3933010.js',
    ]);
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(true);
  });

  it('loads nothing outside wideset.co', () => {
    start(true, 'localhost');
    expect(scripts()).toEqual([]);
  });

  it('stops events, clears the cookies and reloads when consent is withdrawn', () => {
    const { choose, reload } = start(true);
    document.cookie = '_ga=1; Path=/';
    choose(false);
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(false);
    expect(document.cookie).not.toContain('_ga=');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('clears the cookies of any GA4 property', () => {
    document.cookie = '_ga_NEWPROPERTY=1; Path=/';
    start(false);
    expect(document.cookie).not.toContain('_ga_NEWPROPERTY=');
  });

  it('keeps cookies that only start like an analytics one', () => {
    document.cookie = '_gat=1; Path=/';
    start(false);
    expect(document.cookie).toContain('_gat=');
    document.cookie = '_gat=; Max-Age=0; Path=/';
  });

  it('does the same when consent was withdrawn in another tab', () => {
    const { reload } = start(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(reload).not.toHaveBeenCalled();
    choice(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(reload).toHaveBeenCalled();
  });

  it('sends no event once another visible window has withdrawn consent', () => {
    const { reload } = start(true);
    choice(false);
    expect(
      track('search', { search_term: 'modal', search_results: 0, search_source: 'palette' }),
    ).toBe(false);
    expect(reload).toHaveBeenCalled();
  });

  it('does the same, without any event, in a browser without the Cookie Store API', () => {
    vi.useFakeTimers();
    const { reload } = start(true);
    choice(false);
    vi.advanceTimersByTime(2000);
    expect(reload).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('does the same on a page the Back button restores', () => {
    const { reload } = start(true);
    choice(false);
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    expect(reload).toHaveBeenCalled();
  });

  describe('focus', () => {
    const element = (selector: string) => document.querySelector<HTMLElement>(selector)!;
    const pressEnter = (onKeyDown: () => void) => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      onKeyDown();
      document.activeElement!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
      dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
    };

    it('does not reopen the banner when Enter on Reject closes it', () => {
      const { banner } = start(false);
      element('[data-cookie-settings]').focus();
      element('[data-cookie-settings]').click();
      element('[fs-cc="deny"]').focus();
      pressEnter(banner.close);
      expect(banner.open).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(element('[data-cookie-settings]'));
    });

    it('still opens the banner from Cookie settings after that key press', () => {
      const { banner } = start(false);
      element('[data-cookie-settings]').click();
      pressEnter(banner.close);
      element('[data-cookie-settings]').dispatchEvent(
        new MouseEvent('click', { bubbles: true, detail: 0 }),
      );
      expect(banner.open).toHaveBeenCalledTimes(2);
    });

    it('returns focus to where it was before the banner', () => {
      const { banner } = start(false);
      element('input').focus();
      element('[data-allow-analytics]').focus();
      banner.close();
      expect(document.activeElement).toBe(element('input'));
    });

    it('moves focus past the banner when the page had none', () => {
      const { banner } = start(false);
      element('[fs-cc="deny"]').focus();
      banner.close();
      expect(document.activeElement).toBe(element('a'));
    });
  });
});
