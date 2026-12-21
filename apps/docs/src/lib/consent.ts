import { allowTracking, trackManualCopy, trackWebVitals } from './track';

/**
 * Analytics consent, shared with the landing page: wideset.co serves both, and both read the
 * `fs-cc` cookie Finsweet's script writes, so a visitor chooses once. This is the landing page's
 * CookieBanner script; change the two together.
 *
 * Nothing loads before the visitor allows it, and nothing at all outside production.
 */
const PRODUCTION_HOSTS = ['wideset.co', 'www.wideset.co'];
const GTM_ID = 'GTM-KG5BPFDG';
const HUBSPOT_ID = '3933010';
const WITHDRAWAL_CHECK_MS = 2000;
const ANALYTICS_COOKIES = ['_ga', 'hubspotutk', '__hstc', '__hssc', '__hssrc'];
const GA4_PROPERTY_COOKIE_PREFIX = '_ga_';
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type HubSpotCategories = { analytics: boolean; advertisement: boolean; functionality: boolean };
type FinsweetConsent = {
  banner: {
    displayController: { noTransition: boolean };
    isReady: () => boolean;
    open: () => void;
    close: () => void;
    on: (event: 'ready' | 'close', listener: () => void) => void;
  };
  store: {
    userHasConfirmed: () => boolean;
    getConsent: (category: 'analytics') => boolean;
  };
  consentController: {
    updateConsents: (consents: { analytics: boolean }, mode: 'submit') => void;
    on: (event: 'updateconsents', listener: () => void) => void;
  };
};

declare global {
  interface Window {
    /** An array until Finsweet's script has loaded and run what is in it. */
    FsCC?: Pick<((consent: FinsweetConsent) => void)[], 'push'>;
    _hsp?: Pick<unknown[], 'push'>;
    disabledHsPopups?: string[];
  }
}

const cookies = () => document.cookie.split('; ').map((entry) => entry.split(/=(.*)/s));

const expire = (name: string) => {
  document.cookie = `${name}=; Max-Age=0; Path=/`;
  const labels = location.hostname.split('.');
  while (labels.length > 1) {
    document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${labels.join('.')}`;
    labels.shift();
  }
};

const isAnalyticsCookie = (name: string) =>
  ANALYTICS_COOKIES.includes(name) || name.startsWith(GA4_PROPERTY_COOKIE_PREFIX);

const clearAnalyticsCookies = () => {
  cookies()
    .map(([name]) => name)
    .filter(isAnalyticsCookie)
    .forEach(expire);
};

/** The first element after `element` that Tab reaches, so focus resumes where the page starts. */
const focusableAfter = (element: Element) =>
  [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].find(
    (candidate) =>
      element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING &&
      !element.contains(candidate) &&
      !candidate.closest('[hidden]') &&
      (candidate.checkVisibility?.() ?? true),
  );

type Consents = { analytics?: boolean; marketing?: boolean; personalization?: boolean };
/** The choice in the cookie: undefined without one, or when it cannot be read. */
const storedConsents = (): Consents | undefined => {
  const value = cookies().find(([name]) => name === 'fs-cc')?.[1];
  try {
    return value && JSON.parse(decodeURIComponent(decodeURIComponent(value))).consents;
  } catch {
    return undefined;
  }
};

/** Drops what would make Finsweet misread the visitor's choice. Runs before its script. */
export const repairConsentCookie = () => {
  // Finsweet 1.x otherwise clears every readable cookie on the next page load.
  expire('fs-cc-updated');
  const consents = storedConsents();
  // The landing page's first banner granted every category when it was dismissed.
  if (consents?.marketing !== false || consents.personalization !== false) expire('fs-cc');
};

/** Google reads an `arguments` object from the dataLayer and ignores an array. */
const googleConsent: (...call: [string, string, Record<string, string>]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
};

const hubSpot = (...call: unknown[]) => (window._hsp ??= []).push(call);
const setHubSpotConsent = (analytics: boolean) =>
  hubSpot('setHubSpotConsent', { analytics, advertisement: false, functionality: false });

const load = (src: string, id: string) => {
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.append(script);
};

const startAnalytics = (hasConsent: () => boolean, stillAllowed: () => boolean) => {
  if (!PRODUCTION_HOSTS.includes(location.hostname)) return;
  allowTracking(stillAllowed);
  document.addEventListener('copy', trackManualCopy);
  void trackWebVitals();

  googleConsent('consent', 'update', { analytics_storage: 'granted' });
  window.dataLayer?.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  load(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`, 'gtm-script');

  // The portal's loader includes its Ads module even on a site with analytics only.
  (window.disabledHsPopups ??= []).push('ADS');
  setHubSpotConsent(true);
  // The portal can apply its own defaults after it has read the calls queued here.
  hubSpot('addPrivacyConsentListener', ({ categories }: { categories: HubSpotCategories }) => {
    if (
      categories.analytics !== hasConsent() ||
      categories.advertisement ||
      categories.functionality
    )
      setHubSpotConsent(hasConsent());
  });
  load(`https://js.hs-scripts.com/${HUBSPOT_ID}.js`, 'hs-script-loader');
};

/** The trackers on the page cannot be unloaded: cut them off, then reload without them. */
const stopAnalytics = () => {
  allowTracking(false);
  const policy = document.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = "connect-src 'self'; img-src 'self' data: blob:";
  document.head.append(policy);
  googleConsent('consent', 'update', { analytics_storage: 'denied' });
  setHubSpotConsent(false);
  clearAnalyticsCookies();
  location.reload();
};

/** Wires the banner (CookieBanner.astro) and the footer's "Cookie settings" to the consent. */
export const startConsent = () => {
  repairConsentCookie();
  googleConsent('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  (window.FsCC ??= []).push(({ banner, store, consentController }) => {
    const settings = document.querySelector<HTMLElement>('[data-cookie-settings]')!;
    const allow = document.querySelector<HTMLElement>('[data-allow-analytics]')!;
    const deny = document.querySelector<HTMLElement>('#cookie-banner [fs-cc="deny"]')!;
    const choice = document.querySelector<HTMLElement>('[data-cookie-choice]')!;
    const section = document.getElementById('cookie-banner')!;
    const hasConsent = () => store.userHasConfirmed() && store.getConsent('analytics');
    let allowed = hasConsent();
    let returnFocusTo: HTMLElement | null = null;
    let keyHeld = false;
    let swallowKeyClick = false;

    // Withdrawn on another page: this one, open in another tab or brought back by the Back
    // button, still runs the trackers and knows only the choice it loaded with.
    const recheck = () => {
      if (!allowed || storedConsents()?.analytics) return;
      allowed = false;
      stopAnalytics();
    };
    const stillAllowed = () => {
      recheck();
      return allowed;
    };

    if (allowed) startAnalytics(hasConsent, stillAllowed);
    else clearAnalyticsCookies();

    // HubSpot records a press on a button before Finsweet handles the click that withdraws.
    for (const press of ['mousedown', 'touchstart'])
      deny.addEventListener(press, (event) => event.stopImmediatePropagation(), {
        capture: true,
        passive: true,
      });

    const enableSettings = () => {
      // With the transition, a choice made while the banner fades in leaves it open.
      banner.displayController.noTransition = true;
      settings.hidden = false;
    };
    if (banner.isReady()) enableSettings();
    else banner.on('ready', enableSettings);

    section.addEventListener('focusin', (event) => {
      const from = event.relatedTarget;
      if (from instanceof HTMLElement && from !== document.body && !section.contains(from))
        returnFocusTo = from;
    });
    addEventListener('keydown', () => (keyHeld = true), { capture: true });
    addEventListener('keyup', () => (keyHeld = swallowKeyClick = false), { capture: true });
    // Keep: Finsweet closes the banner on Enter's keydown; the browser then clicks whatever has
    // focus by the keypress, which would be the element focus was just handed back to.
    addEventListener(
      'click',
      (event) => {
        if (!swallowKeyClick || event.detail !== 0) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      { capture: true },
    );

    settings.addEventListener('click', () => {
      returnFocusTo = settings;
      choice.hidden = !store.userHasConfirmed();
      choice.textContent = allowed
        ? 'Analytics is currently allowed.'
        : 'Analytics is currently off.';
      banner.open();
      allow.focus({ preventScroll: true });
    });
    allow.addEventListener('click', () => {
      consentController.updateConsents({ analytics: true }, 'submit');
      banner.close();
    });
    banner.on('close', () => {
      const target = returnFocusTo?.isConnected ? returnFocusTo : focusableAfter(section);
      returnFocusTo = null;
      swallowKeyClick = keyHeld;
      target?.focus({ preventScroll: true });
    });
    consentController.on('updateconsents', () => {
      if (hasConsent() === allowed) return;
      allowed = hasConsent();
      if (allowed) startAnalytics(hasConsent, stillAllowed);
      else stopAnalytics();
    });

    const cookieStore = (globalThis as { cookieStore?: EventTarget }).cookieStore;
    if (cookieStore) cookieStore.addEventListener('change', recheck);
    // Keep: browsers without the Cookie Store API (Firefox) get no event when another window
    // withdraws consent, so a visible window reads the cookie again every few seconds.
    else setInterval(() => !document.hidden && recheck(), WITHDRAWAL_CHECK_MS);
    addEventListener('pageshow', (event) => event.persisted && recheck());
    document.addEventListener('visibilitychange', () => !document.hidden && recheck());
  });
};
