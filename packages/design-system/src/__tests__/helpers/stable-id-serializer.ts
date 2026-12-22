import type { SnapshotSerializer } from 'vitest';

// Keep: React 19.0 generates ids like :r0:, 19.1 like «r0», 19.2 like _r_0_.
const generatedId =
  /(^|\s)(radix-)?(:[rR][\da-v]+(?:H[\da-v]+)*:|«[rR][\da-v]+(?:H[\da-v]+)*»|_[rR]_[\da-v]+(?:H[\da-v]+)*_)/g;
const idAttributes = new Set([
  'id',
  'for',
  'aria-activedescendant',
  'aria-controls',
  'aria-describedby',
  'aria-details',
  'aria-errormessage',
  'aria-flowto',
  'aria-labelledby',
  'aria-owns',
  'headers',
  'list',
  'form',
  'data-spreadsheet-cell',
]);

function elements(node: Element | DocumentFragment): Element[] {
  return node instanceof Element
    ? [node, ...node.querySelectorAll('*')]
    : [...node.querySelectorAll('*')];
}

function idValue(attribute: Attr): string | null {
  if (idAttributes.has(attribute.name)) return attribute.value;
  if (attribute.name === 'href' && attribute.value.startsWith('#')) {
    return attribute.value.slice(1);
  }
  return null;
}

export function normalizeSnapshotIds<T extends Element | DocumentFragment>(node: T): T {
  const clone = node.cloneNode(true) as T;
  const ids = new Map<string, string>();

  for (const element of elements(clone)) {
    for (const attribute of element.attributes) {
      const value = idValue(attribute);
      if (value === null) continue;
      const normalized = value.replace(
        generatedId,
        (_match, separator: string, prefix: string | undefined, id: string) => {
          if (!ids.has(id)) ids.set(id, `:id-${ids.size + 1}:`);
          return `${separator}${prefix ?? ''}${ids.get(id)!}`;
        },
      );
      attribute.value = attribute.name === 'href' ? `#${normalized}` : normalized;
    }
  }

  return clone;
}

export const stableIdSerializer: SnapshotSerializer = {
  test(value) {
    return (
      (value instanceof Element || value instanceof DocumentFragment) &&
      elements(value).some((element) =>
        [...element.attributes].some((attribute) => idValue(attribute)?.match(generatedId)),
      )
    );
  },
  serialize(value, config, indentation, depth, refs, printer) {
    return printer(normalizeSnapshotIds(value), config, indentation, depth, refs);
  },
};
