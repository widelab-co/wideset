import { readdirSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { overwritableDefaults } from './helpers/overwritable-defaults';

const SRC = resolve(__dirname, '..');

const shippingFiles = readdirSync(resolve(SRC, 'components'), { recursive: true })
  .map((file) => resolve(SRC, 'components', String(file)))
  .filter((file) => file.endsWith('.tsx') && !/\.(test|stories)\.tsx$|\/examples\//.test(file));

describe('defaults that an explicit undefined would erase', () => {
  it('are absent from the components: wrap the props in omitUndefined', () => {
    expect(shippingFiles.length).toBeGreaterThan(200);
    expect(
      shippingFiles.flatMap((file) =>
        overwritableDefaults(readFileSync(file, 'utf8'), relative(SRC, file)),
      ),
    ).toEqual([]);
  });

  it.each([
    ['an attribute', 'const A = ({ ...props }) => <nav aria-label="Main" {...props} />;'],
    ['a cast', 'const A = ({ ...props }) => <button type="button" {...(props as B)} />;'],
    [
      'a conditional object',
      'const A = ({ on, ...props }) => <i {...(on ? { role: "a" } : {})} {...props} />;',
    ],
    ['a prop that holds props', 'const A = ({ tooltip }) => <Tip side="bottom" {...tooltip} />;'],
    [
      'props gathered first',
      'const A = ({ ...props }) => { const all = { className: "x", ...props }; return <i role="a" {...all} />; };',
    ],
    ['props with a fallback', 'const A = ({ field }) => <input type="text" {...(field ?? {})} />;'],
    ['a member', 'const A = (props) => <Tip side="bottom" {...props.tooltip!} />;'],
    [
      'a shorthand key',
      'const A = ({ ...props }) => { const size = 1; return f({ size, ...props }); };',
    ],
    [
      'props another component in the file takes apart',
      'const A = ({ ...props }) => <i role="a" {...props} />; const B = ({ role, ...props }) => role;',
    ],
    ['an object', 'const A = ({ ...props }) => f({ role: "a", ...props });'],
  ])('are found before %s', (_, code) => {
    expect(overwritableDefaults(code)).toHaveLength(1);
  });

  it('include values the component spreads itself', () => {
    const code =
      'const A = ({ ...props }) => { const own = useOwn(); return <i {...own} {...props} />; };';
    expect(overwritableDefaults(code)).toEqual(['Component.tsx:1 ...own']);
  });

  it.each([
    [
      'wrapped props',
      'const A = ({ ...props }) => <nav aria-label="Main" {...omitUndefined(props)} />;',
    ],
    [
      'a prop taken out of the rest',
      'const A = ({ role = "a", ...props }) => <i role={role} {...props} />;',
    ],
    ['an attribute after the props', 'const A = ({ ...props }) => <i {...props} role="a" />;'],
    [
      "the component's own values",
      'const A = () => { const own = useOwn(); return <i role="a" {...own} />; };',
    ],
  ])('are not reported for %s', (_, code) => {
    expect(overwritableDefaults(code)).toEqual([]);
  });
});
