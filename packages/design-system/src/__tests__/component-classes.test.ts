import { describe, expect, it } from 'vitest';

import { appliedClasses } from './component-classes';

const classesIn = (text: string, file = 'src/components/card/Card.tsx') => [
  ...appliedClasses(file, text).keys(),
];

describe('appliedClasses', () => {
  it.each([
    ['a className', '<div className="table w-full" />', ['table', 'w-full']],
    ['a cn() call', "const x = cn('ring', open && 'shadow');", ['ring', 'shadow']],
    ['a class constant', "const TABLE_CLASS = 'table';", ['table']],
    ['a template literal', '<div className={`table ${size} ring`} />', ['table', 'ring']],
  ])('finds the classes in %s', (_, text, expected) => {
    expect(classesIn(text)).toEqual(expected);
  });

  it('finds the classes in a variants file', () => {
    const text = "export const v = { size: { rounded: 'rounded-ws-control-full' } };";
    expect(classesIn(text, 'src/components/tag/Tag.variants.ts')).toEqual([
      'rounded-ws-control-full',
    ]);
  });

  it.each([
    ['a comment', '/** the tags collapse into one */'],
    ['another prop', '<table data-slot="table" preset="border" />'],
    ['a comparison', "const isShown = cn(state === 'visible' && open);"],
    ['an identifier', 'const { container } = props; list.filter(Boolean);'],
    ['a type', "type Kind = 'table' | 'filter';"],
  ])('ignores a word in %s', (_, text) => {
    expect(classesIn(text)).toEqual([]);
  });
});
