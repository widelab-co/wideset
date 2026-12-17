/**
 * The docs' click events. They reach GA4 through the `Docs clicks` trigger in Google Tag Manager,
 * which matches these names and reads these parameters: rename both sides together.
 */
type Events = {
  copy_install_command: { component?: string };
  copy_code: { component?: string };
  search: { search_term: string };
  select_tab: { component?: string; tab: string };
  use_playground: { component: string };
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    /** Set while the visitor allows analytics and the trackers are on the page (`consent.ts`). */
    docsAnalytics?: boolean;
  }
}

/** Sends an event, or nothing before the visitor has allowed analytics. */
export const track = <Name extends keyof Events>(event: Name, params: Events[Name]) => {
  if (!window.docsAnalytics) return;
  // Tag Manager keeps a value until it is overwritten, so every event writes all three.
  window.dataLayer?.push({
    event,
    component: undefined,
    search_term: undefined,
    tab: undefined,
    ...params,
  });
};

/** The component (`button`) or block (`block-chat`) the page is about, by its registry id. */
export const pageComponent = (pathname = location.pathname) => {
  const [, area, id] = pathname.match(/^\/(components|blocks)\/([^/]+)/) ?? [];
  return id && (area === 'blocks' ? `block-${id}` : id);
};

const COMMAND = /^\s*(npx|npm|pnpm|yarn|bunx?)\s/;

/** Counts copied code: a package manager's command apart from the rest. */
export const trackCopy = (text: string) =>
  track(COMMAND.test(text) ? 'copy_install_command' : 'copy_code', { component: pageComponent() });
