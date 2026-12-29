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
  const element = (selector: string) => document.querySelector<HTMLElement>(selector)!;
  const start = (analytics?: boolean, hostname = 'wideset.co') => {
    const reload = vi.fn();
    vi.stubGlobal('location', { hostname, reload, pathname: '/' });
    document.body.innerHTML =
      '<div id="cookie-banner" tabindex="-1" hidden><p data-cookie-choice></p>' +
      '<button data-reject-analytics>Reject</button><button data-allow-analytics>Allow</button>' +
      '</div><a href="/docs/introduction">Home</a><input aria-label="Search" />' +
      '<button data-cookie-settings hidden>Cookie settings</button>';
    if (analytics !== undefined) choice(analytics);
    startConsent();
    const choose = (value: boolean) =>
      element(value ? '[data-allow-analytics]' : '[data-reject-analytics]').click();
    return { choose, reload, banner: element('#cookie-banner') };
  };

  it('shows the banner until the visitor chooses', () => {
    const { banner, choose } = start();
    expect(banner.hidden).toBe(false);
    choose(false);
    expect(banner.hidden).toBe(true);
  });

  it('keeps the banner closed for a visitor who chose before', () => {
    expect(start(false).banner.hidden).toBe(true);
  });

  it.each([true, false])('stores analytics: %s where the landing page reads it', (analytics) => {
    start().choose(analytics);
    const [, value] = document.cookie.match(/(?:^|; )fs-cc=([^;]*)/)!;
    expect(JSON.parse(decodeURIComponent(decodeURIComponent(value)))).toEqual({
      consents: {
        analytics,
        essential: true,
        marketing: false,
        personalization: false,
        uncategorized: false,
      },
    });
  });

  it('requests nothing before the visitor chooses', () => {
    start();
    expect(scripts()).toEqual([]);
  });

  it('says what the current choice is when reopened', () => {
    start(true);
    element('[data-cookie-settings]').click();
    expect(element('[data-cookie-choice]').textContent).toBe('Analytics is currently allowed.');
  });

  it('says what was chosen in another tab when reopened', () => {
    start(false);
    choice(true);
    element('[data-cookie-settings]').click();
    expect(element('[data-cookie-choice]').textContent).toBe('Analytics is currently allowed.');
  });

  it('loads no tracker after a rejection', () => {
    start(false);
    expect(scripts()).toEqual([]);
    expect(track('search', { search_results: 0, search_source: 'palette' })).toBe(false);
  });

  it('loads only Tag Manager once analytics is allowed', () => {
    start(false).choose(true);
    expect(scripts()).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-KG5BPFDG']);
    expect(track('search', { search_results: 0, search_source: 'palette' })).toBe(true);
  });

  it('loads nothing outside wideset.co', () => {
    start(true, 'localhost');
    expect(scripts()).toEqual([]);
  });

  it('stops events, clears the cookies and reloads when consent is withdrawn', () => {
    const { choose, reload } = start(true);
    document.cookie = '_ga=1; Path=/';
    choose(false);
    expect(track('search', { search_results: 0, search_source: 'palette' })).toBe(false);
    expect(document.cookie).not.toContain('_ga=');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('clears the cookies of any GA4 property', () => {
    document.cookie = '_ga_NEWPROPERTY=1; Path=/';
    start(false);
    expect(document.cookie).not.toContain('_ga_NEWPROPERTY=');
  });

  it('keeps other cookies that start with _ga', () => {
    document.cookie = '_gallery=1; Path=/';
    start(false);
    expect(document.cookie).toContain('_gallery=');
    document.cookie = '_gallery=; Max-Age=0; Path=/';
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
    expect(track('search', { search_results: 0, search_source: 'palette' })).toBe(false);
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
    it('opens on the banner, not on Allow, and returns to Cookie settings', () => {
      const { banner, choose } = start(false);
      element('[data-cookie-settings]').click();
      expect(banner.hidden).toBe(false);
      expect(document.activeElement).toBe(banner);
      choose(false);
      expect(banner.hidden).toBe(true);
      expect(document.activeElement).toBe(element('[data-cookie-settings]'));
    });

    it('ignores a held Enter after a choice until the next key press', () => {
      const { choose } = start();
      const press = (repeat: boolean) =>
        element('input').dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, cancelable: true }),
        );
      press(false);
      expect(press(true)).toBe(true);
      choose(false);
      expect(press(true)).toBe(false);
      expect(press(false)).toBe(true);
      expect(press(true)).toBe(true);
    });

    it('returns to where it was before the banner', () => {
      const { choose } = start();
      element('input').focus();
      element('[data-allow-analytics]').focus();
      choose(true);
      expect(document.activeElement).toBe(element('input'));
    });

    it('moves past the banner when the page had none', () => {
      const { choose } = start();
      element('[data-reject-analytics]').focus();
      choose(false);
      expect(document.activeElement).toBe(element('a'));
    });
  });
});
