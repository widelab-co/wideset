/**
 * The docs' click events. They reach GA4 through the `Docs clicks` trigger in Google Tag Manager,
 * which matches these names and reads these parameters: rename both sides together.
 */
type CopySource = 'code' | 'table' | 'text';

/** Which field a search was typed in: the search dialog, a sidebar filter or a block's file filter. */
export type SearchSource = 'palette' | 'sidebar' | 'files';

type Events = {
  copy_install_command: { component?: string };
  copy_code: { component?: string };
  copy_page: { component?: string };
  copy_text: { component?: string; copy_source: CopySource; copied_text: string };
  search: { search_term: string; search_results: number; search_source: SearchSource };
  select_search_result: { search_term: string; link_url: string; result_position: number };
  switch_theme: { component?: string; theme: 'light' | 'dark'; theme_scope: 'site' | 'preview' };
  web_vitals: { metric_name: string; metric_value: number; metric_rating: string };
  select_file: { component?: string; file_name: string };
  select_tab: { component?: string; tab: string };
  use_playground: { component: string };
};

const PARAMETERS = [
  'component',
  'copied_text',
  'copy_source',
  'file_name',
  'link_url',
  'metric_name',
  'metric_rating',
  'metric_value',
  'result_position',
  'search_results',
  'search_source',
  'search_term',
  'tab',
  'theme',
  'theme_scope',
] as const;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

let allowed = () => false;
/**
 * `consent.ts` turns the events on once the visitor allows analytics and the trackers load. A
 * function is asked again before every event, so a choice made in another tab counts at once.
 */
export const allowTracking = (value: boolean | (() => boolean)) => {
  allowed = typeof value === 'function' ? value : () => value;
};

/** Whether an event sent now would go. */
export const trackingAllowed = () => allowed();

/** Sends an event and says whether it went: nothing does before the visitor allows analytics. */
export const track = <Name extends keyof Events>(event: Name, params: Events[Name]) => {
  if (!allowed()) return false;
  // Tag Manager keeps a value until it is overwritten, so every event writes every parameter.
  (window.dataLayer ??= []).push({
    event,
    ...Object.fromEntries(PARAMETERS.map((name) => [name, undefined])),
    ...params,
  });
  return true;
};

/** The registry id of the component (`button`) or block (`block-chat`) the page is about. */
export const pageItem = (pathname = location.pathname) => {
  const [, area, id] = pathname.match(/^\/(components|blocks)\/([^/]+)/) ?? [];
  return id && (area === 'blocks' ? `block-${id}` : id);
};

/** A command that adds Wideset or a part of it: not `npx wideset skills`, not `npm ls`. */
const INSTALL =
  /^\s*(npx|npm|pnpm|yarn|bunx?)\b.*(\bwideset(@\S+)? (init|add)\b|\b(add|install)\b.* @wideset\/)/m;

/** Counts copied code, the install commands apart from the rest. */
export const trackCopy = (text: string) =>
  track(INSTALL.test(text) ? 'copy_install_command' : 'copy_code', { component: pageItem() });

export const trackTab = (tab: string) => track('select_tab', { component: pageItem(), tab });

export const trackTheme = (theme: 'light' | 'dark', scope: 'site' | 'preview') =>
  track('switch_theme', { component: pageItem(), theme, theme_scope: scope });

/** Real visitors' page speed: each Core Web Vital once it is final, as `web_vitals`. */
export const trackWebVitals = async () => {
  const { onCLS, onFCP, onINP, onLCP, onTTFB } = await import('web-vitals');
  for (const listen of [onCLS, onFCP, onINP, onLCP, onTTFB])
    listen(({ name, value, rating }) =>
      track('web_vitals', {
        metric_name: name,
        metric_value: name === 'CLS' ? Math.round(value * 1000) / 1000 : Math.round(value),
        metric_rating: rating,
      }),
    );
};

export const trackFile = (name: string) =>
  track('select_file', { component: pageItem(), file_name: name });

/**
 * Counts text copied with the keyboard or the context menu, not what a field holds. The copy
 * buttons write to the clipboard without this event and count as `copy_code`.
 */
export const trackManualCopy = (event: Event) => {
  if ((event.target as Element | null)?.closest?.('input, textarea, [contenteditable]')) return;
  const selection = document.getSelection();
  const text = selection?.toString().replace(/\s+/g, ' ').trim();
  if (!text) return;
  const from = selection!.anchorNode;
  const element = from instanceof Element ? from : from?.parentElement;
  const source: CopySource = element?.closest('pre, code')
    ? 'code'
    : element?.closest('table')
      ? 'table'
      : 'text';
  track('copy_text', {
    component: pageItem(),
    copy_source: source,
    copied_text: text.slice(0, 100),
  });
};
