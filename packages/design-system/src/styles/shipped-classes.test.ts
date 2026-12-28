import path from 'path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { componentSources, UNUSED_CLASSES } from '../../scripts/component-sources';
import { compileCss } from '../__tests__/compile-css';
import { componentClassUsage } from '../__tests__/component-classes';

const root = path.resolve(__dirname, '../..');

const WIDESET = /ws-|wds-|typography-/;

const unescape = (selector: string) =>
  selector
    .replace(/\\([0-9a-f]{1,6}) ?/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/\\(.)/g, '$1');

const utilityClasses = (css: string) => {
  const names = new Set<string>();
  postcss.parse(css).walkAtRules('layer', (layer) => {
    if (layer.params !== 'utilities') return;
    layer.each((rule) => {
      const name = rule.type === 'rule' && rule.selector.match(/^\.((?:\\.|[\w-])+)/)?.[1];
      if (name) names.add(unescape(name));
    });
  });
  return [...names];
};

describe('styles.css', () => {
  it('ships an unprefixed class only when a component applies it', () => {
    const usage = componentClassUsage(root);
    const shipped = utilityClasses(compileCss('index.css', '', componentSources));

    expect(shipped).toContain('flex');
    expect(shipped.filter((name) => !WIDESET.test(name) && !usage.has(name))).toEqual([]);
  }, 60_000);

  it('leaves out no class that a component applies', () => {
    const usage = componentClassUsage(root);
    const applied = UNUSED_CLASSES.filter((name) => usage.has(name)).map(
      (name) => `${name}: remove it from UNUSED_CLASSES, used in ${usage.get(name)}`,
    );

    expect(applied).toEqual([]);
  });
});
