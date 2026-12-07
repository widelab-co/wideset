const ITEM = '[role="treeitem"]';

// Keep: Safari before 17.4 and jsdom lack checkVisibility; there only `hidden` is checked
const isShown = (item: HTMLElement) =>
  typeof item.checkVisibility === 'function'
    ? item.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true })
    : !item.closest('[hidden]');

/** Items the keyboard can reach: a shut group renders none, and a hidden item is skipped. */
export const visibleItems = (tree: HTMLElement) =>
  Array.from(tree.querySelectorAll<HTMLElement>(ITEM)).filter(isShown);

export const parentItem = (item: HTMLElement) =>
  item.parentElement?.closest<HTMLElement>(ITEM) ?? null;

export const labelOf = (item: HTMLElement) => {
  const id = item.getAttribute('aria-labelledby');
  return (id && item.ownerDocument.getElementById(id)?.textContent?.trim()) || '';
};

export const typeAheadTarget = (items: HTMLElement[], from: number, char: string) => {
  const needle = char.toLocaleLowerCase();
  for (let step = 1; step <= items.length; step++) {
    const item = items[(from + step) % items.length];
    if (labelOf(item).toLocaleLowerCase().startsWith(needle)) return item;
  }
  return undefined;
};
