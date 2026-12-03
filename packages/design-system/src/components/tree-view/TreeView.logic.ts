const ITEM = '[role="treeitem"]';

// A shut group renders nothing, so every item in the DOM is on screen.
export const visibleItems = (tree: HTMLElement) =>
  Array.from(tree.querySelectorAll<HTMLElement>(ITEM));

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
