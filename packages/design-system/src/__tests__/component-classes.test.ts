import { describe, expect, it } from 'vitest';

import { appliedClasses } from './component-classes';

const classesIn = (text: string) => [
  ...appliedClasses('src/components/card/Card.tsx', text).keys(),
];

describe('appliedClasses', () => {
  it.each([
    ['a className', '<div className="table w-full" />', ['table', 'w-full']],
    ['a cn() call', "const x = cn('ring', open && 'shadow');", ['ring', 'shadow']],
    ['the keys of a cn() object', "cn({ 'flex-row': isRow, ring: isOpen });", ['flex-row', 'ring']],
    [
      'the keys of a conditional object',
      "cn('flex', isOpen && { ring: isActive });",
      ['flex', 'ring'],
    ],
    ['the keys of an object in an array', "cn(['flex', { ring: isActive }]);", ['flex', 'ring']],
    ['a className with a capitalised word', '<div className="Card table" />', ['Card', 'table']],
    [
      'the className of a compound variant',
      "cva('flex', { compoundVariants: [{ variant: 'outline', className: 'ring' }] });",
      ['flex', 'ring'],
    ],
    ['a cn() call in another prop', "<Card icon={() => cn('ring')} />", ['ring']],
    ['a constant', "const PADDING_RESET = { sm: 'table', md: 'ring' };", ['table', 'ring']],
    ['a function', "const shape = () => 'rounded';", ['rounded']],
    ['a className in a props object', "<Card contentProps={{ className: 'ring' }} />", ['ring']],
    ['a classNames map', "<Card classNames={{ root: 'ring' }} />", ['ring']],
    ['a default className', "const Card = ({ className = 'ring' }) => null;", ['ring']],
    ['a variant', "cva('', { variants: { shape: { rounded: 'ring' } } });", ['ring']],
    ['a template literal', '<div className={`table ${size} ring`} />', ['table', 'ring']],
  ])('finds the classes in %s', (_, text, expected) => {
    expect(classesIn(text)).toEqual(expected);
  });

  it.each([
    ['a comment', '/** the tags collapse into one */'],
    ['another prop', '<table data-slot="table" preset="border" />'],
    ['a comparison', "const isShown = state === 'visible';"],
    ['an identifier', 'const { container } = props; list.filter(Boolean);'],
    ['a type', "type Kind = 'table' | 'filter';"],
    ['a default prop', "const Tag = ({ variant = 'outline' }) => null;"],
    ['a default variant', "cva('', { defaultVariants: { variant: 'outline' } });"],
    ['a case', "switch (variant) { case 'outline': break; }"],
    ['a property name', "const theme = { 'drop-shadow': [isWs] };"],
    ['prose', "const label = 'Clear filter';"],
    ['an import', "import { ListItem } from 'list-item';"],
  ])('ignores a word in %s', (_, text) => {
    expect(classesIn(text)).toEqual([]);
  });
});
