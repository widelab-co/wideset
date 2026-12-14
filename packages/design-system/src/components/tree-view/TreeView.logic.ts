const ITEM = '[role="treeitem"]';

export const isShown = (item: HTMLElement) =>
  typeof item.checkVisibility === 'function'
    ? item.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true })
    : !item.closest('[hidden]');

export const visibleItems = (tree: HTMLElement) =>
  Array.from(tree.querySelectorAll<HTMLElement>(ITEM)).filter(isShown);

export const parentItem = (item: HTMLElement) =>
  item.parentElement?.closest<HTMLElement>(ITEM) ?? null;

export const labelOf = (item: HTMLElement) =>
  (item.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => item.ownerDocument.getElementById(id)?.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');

export const typeAheadTarget = (items: HTMLElement[], from: number, char: string) => {
  const needle = char.toLocaleLowerCase();
  for (let step = 1; step <= items.length; step++) {
    const item = items[(from + step) % items.length];
    if (labelOf(item).toLocaleLowerCase().startsWith(needle)) return item;
  }
  return undefined;
};
