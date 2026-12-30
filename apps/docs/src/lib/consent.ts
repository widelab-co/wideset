import { allowTracking, trackManualCopy, trackWebVitals } from './track';

/**
 * Analytics consent, shared with the landing page: wideset.co serves both, and both read the
 * `fs-cc` cookie, so a visitor chooses once. The landing page writes it with Finsweet's script and
 * the docs write the same format themselves; change the two together.
 *
 * Nothing loads before the visitor allows it, and nothing at all outside production.
 */
const PRODUCTION_HOSTS = ['wideset.co', 'www.wideset.co'];
const GTM_ID = 'GTM-KG5BPFDG';
const WITHDRAWAL_CHECK_MS = 2000;
const CONSENT_MAX_AGE_S = 180 * 24 * 60 * 60;
// HubSpot's too: the docs do not load HubSpot, but the landing page on the same domain does.
const ANALYTICS_COOKIES = ['_ga', 'hubspotutk', '__hstc', '__hssc', '__hssrc'];
const GA4_PROPERTY_COOKIE_PREFIX = '_ga_';
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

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

const storeChoice = (analytics: boolean) => {
  const consents = {
    analytics,
    essential: true,
    marketing: false,
    personalization: false,
    uncategorized: false,
  };
  const value = encodeURIComponent(encodeURIComponent(JSON.stringify({ consents })));
  document.cookie = `fs-cc=${value}; Max-Age=${CONSENT_MAX_AGE_S}; Path=/`;
};

/** Drops what would make the landing page's Finsweet script misread the visitor's choice. */
export const repairConsentCookie = () => {
  // Finsweet 1.x otherwise clears every readable cookie when the landing page next loads.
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

const load = (src: string, id: string) => {
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.append(script);
};

const startAnalytics = (stillAllowed: () => boolean) => {
  if (!PRODUCTION_HOSTS.includes(location.hostname)) return;
  allowTracking(stillAllowed);
  document.addEventListener('copy', trackManualCopy);
  void trackWebVitals();

  googleConsent('consent', 'update', { analytics_storage: 'granted' });
  window.dataLayer?.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  load(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`, 'gtm-script');
};

/** The trackers on the page cannot be unloaded: cut them off, then reload without them. */
const stopAnalytics = () => {
  allowTracking(false);
  const policy = document.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = "connect-src 'self'; img-src 'self' data: blob:";
  document.head.append(policy);
  googleConsent('consent', 'update', { analytics_storage: 'denied' });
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

  const settings = document.querySelector<HTMLElement>('[data-cookie-settings]')!;
  const allow = document.querySelector<HTMLElement>('[data-allow-analytics]')!;
  const reject = document.querySelector<HTMLElement>('[data-reject-analytics]')!;
  const choice = document.querySelector<HTMLElement>('[data-cookie-choice]')!;
  const banner = document.getElementById('cookie-banner')!;
  let allowed = storedConsents()?.analytics === true;
  let returnFocusTo: HTMLElement | null = null;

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

  if (allowed) startAnalytics(stillAllowed);
  else clearAnalyticsCookies();

  banner.hidden = storedConsents() !== undefined;
  settings.hidden = false;

  banner.addEventListener('focusin', (event) => {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && from !== document.body && !banner.contains(from))
      returnFocusTo = from;
  });

  settings.addEventListener('click', () => {
    returnFocusTo = settings;
    choice.hidden = storedConsents() === undefined;
    choice.textContent = storedConsents()?.analytics
      ? 'Analytics is currently allowed.'
      : 'Analytics is currently off.';
    banner.hidden = false;
    banner.focus({ preventScroll: true });
  });

  const ignoreHeldEnter = (event: KeyboardEvent) => {
    if (!event.repeat) document.removeEventListener('keydown', ignoreHeldEnter, true);
    else if (event.key === 'Enter') event.preventDefault();
  };

  const choose = (analytics: boolean) => {
    storeChoice(analytics);
    // Keep: while Enter is held, the browser clicks whatever button focus moves to after the choice.
    document.addEventListener('keydown', ignoreHeldEnter, true);
    const target = returnFocusTo?.isConnected ? returnFocusTo : focusableAfter(banner);
    returnFocusTo = null;
    banner.hidden = true;
    target?.focus({ preventScroll: true });
    if (analytics === allowed) return;
    allowed = analytics;
    if (allowed) startAnalytics(stillAllowed);
    else stopAnalytics();
  };
  allow.addEventListener('click', () => choose(true));
  reject.addEventListener('click', () => choose(false));

  const cookieStore = (globalThis as { cookieStore?: EventTarget }).cookieStore;
  if (cookieStore) cookieStore.addEventListener('change', recheck);
  // Keep: older browsers without the Cookie Store API get no event when another window
  // withdraws consent, so a visible window reads the cookie again every few seconds.
  else setInterval(() => !document.hidden && recheck(), WITHDRAWAL_CHECK_MS);
  addEventListener('pageshow', (event) => event.persisted && recheck());
  document.addEventListener('visibilitychange', () => !document.hidden && recheck());
};
