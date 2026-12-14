import path from 'path';
import { describe, expect, it } from 'vitest';

import { compileCss, hasRule } from '../__tests__/compile-css';
import { widesetClassUsage } from '../__tests__/wideset-classes';

const root = path.resolve(__dirname, '../..');

describe('Wideset classes', () => {
  it('compiles every class used in src and in the specs’ code', () => {
    const usage = widesetClassUsage(root);
    const css = compileCss('index.css', [...usage.keys()].join(' '));

    const missing = [...usage]
      .filter(([base]) => !hasRule(css, base))
      .flatMap(([base, files]) => [...files].map((file) => `${file}: ${base}`))
      .sort();
    expect(missing).toEqual([]);
  }, 120_000);

  it('compiles a candidate containing quotes and a backslash', () => {
    const candidate = String.raw`content-['a"b\_c']`;
    const css = compileCss('index.css', candidate);

    expect(hasRule(css, candidate)).toBe(true);
  }, 120_000);
});
