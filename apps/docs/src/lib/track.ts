/**
 * The docs' click events. They reach GA4 through the `Docs clicks` trigger in Google Tag Manager,
 * which matches these names and reads these parameters: rename both sides together.
 */
type Events = {
  copy_install_command: { component?: string };
  copy_code: { component?: string };
  copy_page: { component?: string };
  search: { search_term: string };
  select_tab: { component?: string; tab: string };
  use_playground: { component: string };
};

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
    component: undefined,
    search_term: undefined,
    tab: undefined,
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
