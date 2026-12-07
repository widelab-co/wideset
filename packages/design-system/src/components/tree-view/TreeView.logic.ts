const ITEM = '[role="treeitem"]';

// Without checkVisibility (Safari before 17.4, jsdom) only the hidden attribute is seen.
const isShown = (item: HTMLElement) =>
  typeof item.checkVisibility === 'function'
    ? item.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true })
    : !item.closest('[hidden]');

// A shut group renders nothing; an item the caller hides cannot take the focus, so it is skipped.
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
